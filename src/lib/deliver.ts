/**
 * Server-side delivery for form submissions.
 * Configure ONE of:
 *   • Resend email:  RESEND_API_KEY + MAIL_FROM_EMAIL + ENQUIRY_TO_EMAIL / CAREERS_TO_EMAIL
 *   • Webhook:       ENQUIRY_WEBHOOK_URL / CAREERS_WEBHOOK_URL (receives JSON)
 * With neither configured, submissions are rejected with a clear "awaiting configuration" state
 * (in development they are accepted and logged so the flow can be tested).
 */
type Attachment = { filename: string; content: string /* base64 */ };

export type DeliveryResult = { ok: true; delivered: boolean } | { ok: false; reason: "unconfigured" | "failed" };

export async function deliver(kind: "enquiry" | "careers", subject: string, fields: Record<string, string>, attachment?: Attachment): Promise<DeliveryResult> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM_EMAIL;
  const to = kind === "enquiry" ? process.env.ENQUIRY_TO_EMAIL : process.env.CAREERS_TO_EMAIL || process.env.ENQUIRY_TO_EMAIL;
  const webhook = kind === "enquiry" ? process.env.ENQUIRY_WEBHOOK_URL : process.env.CAREERS_WEBHOOK_URL;

  try {
    if (key && from && to) {
      const text = Object.entries(fields).map(([k, v]) => `${k}:\n${v || "—"}`).join("\n\n");
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from, to: [to], subject, text,
          reply_to: fields["Email"] || undefined,
          attachments: attachment ? [attachment] : undefined,
        }),
      });
      return res.ok ? { ok: true, delivered: true } : { ok: false, reason: "failed" };
    }
    if (webhook) {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, subject, fields, attachment, submittedAt: new Date().toISOString() }),
      });
      return res.ok ? { ok: true, delivered: true } : { ok: false, reason: "failed" };
    }
  } catch {
    return { ok: false, reason: "failed" };
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`[${kind}] delivery not configured — submission accepted in development only:`, subject);
    return { ok: true, delivered: false };
  }
  return { ok: false, reason: "unconfigured" };
}

/** Best-effort in-memory rate limit (per server instance). Use a shared store (e.g. Upstash) at scale. */
const hits = new Map<string, number[]>();
export function rateLimited(ip: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > limit;
}
