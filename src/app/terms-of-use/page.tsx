import { LegalPage, legalMetadata } from "@/components/ui/LegalPage";

export const metadata = legalMetadata("terms-of-use", "/terms-of-use");

export default function TermsOfUsePage() {
  return <LegalPage pageKey="terms-of-use" />;
}
