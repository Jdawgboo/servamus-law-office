/**
 * Renders a contact detail as a link when a real href is configured,
 * otherwise as plain text — so placeholders never become broken links.
 */
export function ContactValue({ value, href, type }: { value: string; href: string; type: "tel" | "email" }) {
  if (!href) return <span className="placeholder-note">{value}</span>;
  const url = href.startsWith("mailto:") || href.startsWith("tel:") ? href : type === "email" ? `mailto:${href}` : `tel:${href}`;
  return <a href={url}>{value}</a>;
}
