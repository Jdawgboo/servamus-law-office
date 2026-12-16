"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CV_EXT, CV_MAX_BYTES } from "@/lib/validation";

type Errors = Partial<Record<"fullName" | "email" | "cv" | "consent", string>>;
const LABELS = { fullName: "Full name", email: "Email address", cv: "CV", consent: "Privacy notice" } as const;

export function CvForm({ positions }: { positions: string[] }) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [devNote, setDevNote] = useState(false);
  const [fileName, setFileName] = useState("");
  const startedAt = useRef(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => { startedAt.current = Date.now(); }, []);
  useEffect(() => { if (status === "success") successRef.current?.focus(); }, [status]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const found: Errors = {};
    if (!String(fd.get("fullName") ?? "").trim()) found.fullName = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(fd.get("email") ?? "").trim())) found.email = "Please enter a valid email address.";
    const file = fd.get("cv");
    if (!(file instanceof File) || file.size === 0) found.cv = "Please attach your CV.";
    else if (file.size > CV_MAX_BYTES) found.cv = "Your CV must be 5 MB or smaller.";
    else if (!CV_EXT.test(file.name)) found.cv = "Please attach a PDF or Word document.";
    if (fd.get("consent") !== "on") found.consent = "Please confirm you have read the privacy notice.";
    setErrors(found);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    fd.set("startedAt", String(startedAt.current));
    setStatus("sending");
    try {
      const res = await fetch("/api/careers", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setDevNote(json.delivered === false);
        setStatus("success");
        form.reset();
        setFileName("");
        return;
      }
      if (res.status === 422 && json.errors) {
        setErrors(json.errors);
        setStatus("idle");
        return;
      }
      setMessage(res.status === 503 ? "Online applications are not yet available while the website is being configured. Please apply by email." : "Your application could not be sent. Please try again shortly.");
      setStatus("error");
    } catch {
      setMessage("Your application could not be sent. Please check your connection and try again.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} className="form-success" role="status">
        <p className="form-success__title">Thank you. Your application has been received.</p>
        <p>We read every application carefully and will be in touch if there is a suitable opportunity.</p>
        {devNote && <p className="placeholder-flag">Development mode: delivery is not yet configured, so this application was not sent anywhere.</p>}
      </div>
    );
  }

  const keys = (Object.keys(errors) as (keyof Errors)[]).filter((k) => errors[k]);
  const inv = (k: keyof Errors) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `cv-${k}-err` : undefined });
  const err = (k: keyof Errors) => errors[k] && <p id={`cv-${k}-err`} className="field__error">{errors[k]}</p>;

  return (
    <form className="form" noValidate onSubmit={onSubmit} encType="multipart/form-data">
      {keys.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} className="form-errors" role="alert">
          <p className="form-errors__title">Please correct the following:</p>
          <ul>{keys.map((k) => <li key={k}><a href={`#cv-${k}`}>{LABELS[k]}: {errors[k]}</a></li>)}</ul>
        </div>
      )}
      <div className="form__grid">
        <div className="field">
          <label htmlFor="cv-fullName">Full name <span className="req" aria-hidden="true">*</span></label>
          <input id="cv-fullName" name="fullName" type="text" autoComplete="name" required {...inv("fullName")} />
          {err("fullName")}
        </div>
        <div className="field">
          <label htmlFor="cv-email">Email address <span className="req" aria-hidden="true">*</span></label>
          <input id="cv-email" name="email" type="email" autoComplete="email" required {...inv("email")} />
          {err("email")}
        </div>
        <div className="field">
          <label htmlFor="cv-position">Position or area of interest <span className="opt">(optional)</span></label>
          <select id="cv-position" name="position" defaultValue="">
            <option value="">General application</option>
            <option value="Internship">Internship</option>
            {positions.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cv-cv">CV <span className="req" aria-hidden="true">*</span></label>
          <div className="file">
            <input id="cv-cv" name="cv" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required {...inv("cv")} onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
            <span className="file__label" aria-hidden="true">{fileName || "Choose a file — PDF or Word, max 5 MB"}</span>
          </div>
          {err("cv")}
        </div>
        <div className="field field--full">
          <label htmlFor="cv-note">Covering note <span className="opt">(optional)</span></label>
          <textarea id="cv-note" name="note" rows={5} maxLength={3000} />
        </div>
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="cv-website">Website</label>
        <input id="cv-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field field--check">
        <input id="cv-consent" name="consent" type="checkbox" {...inv("consent")} />
        <label htmlFor="cv-consent">I consent to Servamus Law Office processing my application as described in the <Link href="/privacy-policy" className="text-link">Privacy Policy</Link>. <span className="req" aria-hidden="true">*</span></label>
        {err("consent")}
      </div>
      {status === "error" && <div className="form-errors" role="alert"><p className="form-errors__title">{message}</p></div>}
      <div className="form__actions">
        <button type="submit" className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Submit application"}</button>
      </div>
    </form>
  );
}
