import { LegalPage, legalMetadata } from "@/components/ui/LegalPage";

export const metadata = legalMetadata("privacy-policy", "/privacy-policy");

export default function PrivacyPolicyPage() {
  return <LegalPage pageKey="privacy-policy" />;
}
