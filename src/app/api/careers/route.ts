import { deliver, rateLimited } from "@/lib/deliver";
import { CV_EXT, CV_MAX_BYTES, CV_TYPES, MIN_FILL_MS } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(`cv:${ip}`, 3)) return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  const started = Number(form.get("startedAt"));
  if (form.get("website") || !started || Date.now() - started < MIN_FILL_MS) return Response.json({ ok: true, delivered: false });

  const str = (k: string) => String(form.get(k) ?? "").trim();
  const name = str("fullName"), email = str("email"), position = str("position"), note = str("note");
  const file = form.get("cv");
  const errors: Record<string, string> = {};
  if (!name) errors.fullName = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Please enter a valid email address.";
  if (!(file instanceof File) || file.size === 0) errors.cv = "Please attach your CV.";
  else if (file.size > CV_MAX_BYTES) errors.cv = "Your CV must be 5 MB or smaller.";
  else if (!CV_EXT.test(file.name) || (file.type && !CV_TYPES.includes(file.type))) errors.cv = "Please attach a PDF or Word document.";
  if (form.get("consent") !== "on") errors.consent = "Please confirm you have read the privacy notice.";
  if (Object.keys(errors).length) return Response.json({ ok: false, error: "invalid", errors }, { status: 422 });

  const cv = file as File;
  const result = await deliver(
    "careers",
    `CV submission: ${name}${position ? ` — ${position}` : ""}`,
    { "Full name": name, Email: email, "Position / area of interest": position, "Covering note": note },
    { filename: cv.name.replace(/[^\w.\- ]/g, "_"), content: Buffer.from(await cv.arrayBuffer()).toString("base64") },
  );
  if (!result.ok) return Response.json({ ok: false, error: result.reason }, { status: result.reason === "unconfigured" ? 503 : 502 });
  return Response.json(result);
}
