import { LegalPage, legalMetadata } from "@/components/ui/LegalPage";

export const metadata = legalMetadata("disclaimer", "/disclaimer");

export default function DisclaimerPage() {
  return <LegalPage pageKey="disclaimer" />;
}
