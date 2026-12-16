import { LegalPage, legalMetadata } from "@/components/ui/LegalPage";

export const metadata = legalMetadata("cookie-policy", "/cookie-policy");

export default function CookiePolicyPage() {
  return <LegalPage pageKey="cookie-policy" />;
}
