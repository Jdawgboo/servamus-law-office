import { deliver, rateLimited } from "@/lib/deliver";
import { MIN_FILL_MS, validateEnquiry, type EnquiryInput } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  // Spam protection: honeypot field must be empty; form must not be submitted implausibly fast.
  const started = Number(body.startedAt);
  if (body.website || !started || Date.now() - started < MIN_FILL_MS) {
    return Response.json({ ok: true, delivered: false }); // silently accept bots
  }

  const s = (k: string) => (typeof body[k] === "string" ? (body[k] as string) : "");
  const input: EnquiryInput = {
    fullName: s("fullName"), email: s("email"), phone: s("phone"), organisation: s("organisation"),
    enquiryType: s("enquiryType"), subject: s("subject"), message: s("message"), consent: body.consent === true,
  };
  const errors = validateEnquiry(input);
  if (Object.keys(errors).length) return Response.json({ ok: false, error: "invalid", errors }, { status: 422 });

  const result = await deliver("enquiry", `Website enquiry: ${input.subject}`, {
    "Full name": input.fullName, Email: input.email, Telephone: input.phone, Organisation: input.organisation,
    "Nature of enquiry": input.enquiryType, Subject: input.subject, Message: input.message,
  });
  if (!result.ok) return Response.json({ ok: false, error: result.reason }, { status: result.reason === "unconfigured" ? 503 : 502 });
  return Response.json(result);
}
