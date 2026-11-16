import type { Metadata } from "next";
import { LegalHolding } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Privacy", robots: { index: false, follow: true } };

export default function Page() {
  return <LegalHolding title="Privacy" />;
}
