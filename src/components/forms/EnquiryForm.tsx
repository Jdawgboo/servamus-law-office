"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ENQUIRY_TYPES, LIMITS, validateEnquiry, type EnquiryInput, type FieldErrors } from "@/lib/validation";

const EMPTY: EnquiryInput = { fullName: "", email: "", phone: "", organisation: "", enquiryType: "", subject: "", message: "", consent: false };

type Status = "idle" | "sending" | "success" | "error";

const LABELS: Record<keyof EnquiryInput, string> = {
  fullName: "Full name", email: "Email address", phone: "Telephone", organisation: "Organisation",
  enquiryType: "Nature of enquiry", subject: "Subject", message: "Message", consent: "Acknowledgement",
};

export function EnquiryForm({ fallbackEmail }: { fallbackEmail: { label: string; href: string } }) {
  const [data, setData] = useState<EnquiryInput>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMsg, setServerMsg] = useState("");
  const [devNote, setDevNote] = useState(false);
  const startedAt = useRef(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => { startedAt.current = Date.now(); }, []);
  useEffect(() => { if (status === "success") successRef.current?.focus(); }, [status]);

  const set = <K extends keyof EnquiryInput>(k: K, v: EnquiryInput[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateEnquiry(data);
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setStatus("sending");
    setServerMsg("");
    try {
      const honeypot = (e.currentTarget.elements.namedItem("website") as HTMLInputElement)?.value ?? "";
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, website: honeypot, startedAt: startedAt.current }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setDevNote(json.delivered === false);
        setStatus("success");
        setData(EMPTY);
        return;
      }
      if (res.status === 422 && json.errors) {
        setErrors(json.errors);
        setStatus("idle");
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      setServerMsg(
        res.status === 503
          ? "Online enquiries are not yet available while the website is being configured."
          : res.status === 429
            ? "Too many submissions have been received from your connection. Please try again later."
            : "Your enquiry could not be sent. Please try again in a moment.",
      );
      setStatus("error");
    } catch {
      setServerMsg("Your enquiry could not be sent. Please check your connection and try again.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} className="form-success" role="status">
        <p className="form-success__title">Thank you. Your enquiry has been received.</p>
        <p>A member of the firm will respond as soon as practicable. Please remember that submitting an enquiry does not create a lawyer–client relationship.</p>
        {devNote && <p className="placeholder-flag">Development mode: email delivery is not yet configured, so this enquiry was not sent anywhere. See README → “Form delivery”.</p>}
        <button type="button" className="arrow-link" onClick={() => setStatus("idle")}>Send another enquiry <span className="arrow" aria-hidden="true">→</span></button>
      </div>
    );
  }

  const errorKeys = (Object.keys(errors) as (keyof EnquiryInput)[]).filter((k) => errors[k]);
  const fieldProps = (k: keyof EnquiryInput) => ({
    id: `enq-${k}`,
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `enq-${k}-err` : undefined,
  });
  const err = (k: keyof EnquiryInput) => errors[k] && <p id={`enq-${k}-err`} className="field__error">{errors[k]}</p>;

  return (
    <form className="form" noValidate onSubmit={onSubmit} aria-describedby="enquiry-notice">
      {errorKeys.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} className="form-errors" role="alert" aria-labelledby="enq-err-title">
          <p id="enq-err-title" className="form-errors__title">Please correct the following:</p>
          <ul>{errorKeys.map((k) => <li key={k}><a href={`#enq-${k}`}>{LABELS[k]}: {errors[k]}</a></li>)}</ul>
        </div>
      )}

      <div className="form__grid">
        <div className="field">
          <label htmlFor="enq-fullName">Full name <span className="req" aria-hidden="true">*</span></label>
          <input {...fieldProps("fullName")} type="text" autoComplete="name" required maxLength={LIMITS.name} value={data.fullName} onChange={(e) => set("fullName", e.target.value)} />
          {err("fullName")}
        </div>
        <div className="field">
          <label htmlFor="enq-email">Email address <span className="req" aria-hidden="true">*</span></label>
          <input {...fieldProps("email")} type="email" autoComplete="email" required maxLength={LIMITS.email} value={data.email} onChange={(e) => set("email", e.target.value)} />
          {err("email")}
        </div>
        <div className="field">
          <label htmlFor="enq-phone">Telephone <span className="opt">(optional)</span></label>
          <input {...fieldProps("phone")} type="tel" autoComplete="tel" maxLength={LIMITS.phone} value={data.phone} onChange={(e) => set("phone", e.target.value)} />
          {err("phone")}
        </div>
        <div className="field">
          <label htmlFor="enq-organisation">Organisation <span className="opt">(optional)</span></label>
          <input {...fieldProps("organisation")} type="text" autoComplete="organization" maxLength={LIMITS.organisation} value={data.organisation} onChange={(e) => set("organisation", e.target.value)} />
          {err("organisation")}
        </div>
        <div className="field">
          <label htmlFor="enq-enquiryType">Nature of enquiry <span className="req" aria-hidden="true">*</span></label>
          <select {...fieldProps("enquiryType")} required value={data.enquiryType} onChange={(e) => set("enquiryType", e.target.value)}>
            <option value="">Please select</option>
            {ENQUIRY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {err("enquiryType")}
        </div>
        <div className="field">
          <label htmlFor="enq-subject">Subject <span className="req" aria-hidden="true">*</span></label>
          <input {...fieldProps("subject")} type="text" required maxLength={LIMITS.subject} value={data.subject} onChange={(e) => set("subject", e.target.value)} />
          {err("subject")}
        </div>
        <div className="field field--full">
          <label htmlFor="enq-message">Message <span className="req" aria-hidden="true">*</span></label>
          <p id="enq-message-hint" className="field__hint">A brief, general description is sufficient. Please do not include confidential details at this stage.</p>
          <textarea
            {...fieldProps("message")}
            aria-describedby={[errors.message ? "enq-message-err" : "", "enq-message-hint"].filter(Boolean).join(" ")}
            rows={7}
            required
            maxLength={LIMITS.message}
            value={data.message}
            onChange={(e) => set("message", e.target.value)}
          />
          {err("message")}
        </div>
      </div>

      {/* Honeypot — hidden from people and assistive technology; bots tend to fill it. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="enq-website">Website</label>
        <input id="enq-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-notice" id="enquiry-notice">
        <p><strong>Important.</strong> Please do not send confidential, privileged or time-sensitive information, or case documents, through this form. Submitting an enquiry does not create a lawyer–client relationship; such a relationship arises only when expressly agreed in writing by the firm.</p>
        <p>We use the information you provide only to respond to your enquiry, as described in our <Link href="/privacy-policy" className="text-link">Privacy Policy</Link>.</p>
      </div>

      <div className="field field--check">
        <input {...fieldProps("consent")} type="checkbox" checked={data.consent} onChange={(e) => set("consent", e.target.checked)} />
        <label htmlFor="enq-consent">I have read and understood the notice above. <span className="req" aria-hidden="true">*</span></label>
        {err("consent")}
      </div>

      {status === "error" && (
        <div className="form-errors" role="alert">
          <p className="form-errors__title">{serverMsg}</p>
          {fallbackEmail.href ? (
            <p>You may also contact us by email at <a className="text-link" href={`mailto:${fallbackEmail.href}`}>{fallbackEmail.label}</a>.</p>
          ) : (
            <p>You may also contact the firm directly using the details on this page.</p>
          )}
        </div>
      )}

      <div className="form__actions">
        <button type="submit" className="btn" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send enquiry"}
        </button>
        <p className="field__hint"><span aria-hidden="true">*</span> Required field</p>
      </div>
    </form>
  );
}
