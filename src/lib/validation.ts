/** Shared (client + server) validation for the enquiry form. */
export const ENQUIRY_TYPES = [
  "General enquiry",
  "New matter",
  "Existing matter",
  "Media enquiry",
  "Other",
] as const;

export type EnquiryInput = {
  fullName: string;
  email: string;
  phone: string;
  organisation: string;
  enquiryType: string;
  subject: string;
  message: string;
  consent: boolean;
};

export type FieldErrors = Partial<Record<keyof EnquiryInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d\s.-]{6,24}$/;

export const LIMITS = { name: 120, email: 160, phone: 24, organisation: 160, subject: 160, message: 4000 } as const;

export function validateEnquiry(d: EnquiryInput): FieldErrors {
  const e: FieldErrors = {};
  if (!d.fullName.trim()) e.fullName = "Please enter your full name.";
  else if (d.fullName.length > LIMITS.name) e.fullName = "Please shorten your name.";
  if (!d.email.trim()) e.email = "Please enter your email address.";
  else if (!EMAIL.test(d.email.trim()) || d.email.length > LIMITS.email) e.email = "Please enter a valid email address, for example name@example.com.";
  if (d.phone.trim() && !PHONE.test(d.phone.trim())) e.phone = "Please enter a valid telephone number, or leave this field blank.";
  if (d.organisation.length > LIMITS.organisation) e.organisation = "Please shorten the organisation name.";
  if (!d.enquiryType) e.enquiryType = "Please select the nature of your enquiry.";
  if (!d.subject.trim()) e.subject = "Please enter a subject.";
  else if (d.subject.length > LIMITS.subject) e.subject = "Please shorten the subject.";
  if (!d.message.trim()) e.message = "Please enter a brief message.";
  else if (d.message.trim().length < 20) e.message = "Please provide a little more detail (at least 20 characters).";
  else if (d.message.length > LIMITS.message) e.message = `Please keep your message under ${LIMITS.message} characters.`;
  if (!d.consent) e.consent = "Please confirm you have read the notice above.";
  return e;
}

/** Minimum time (ms) a genuine visitor takes to complete the form. */
export const MIN_FILL_MS = 3000;

export const CV_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
export const CV_EXT = /\.(pdf|docx?)$/i;
export const CV_MAX_BYTES = 5 * 1024 * 1024;
