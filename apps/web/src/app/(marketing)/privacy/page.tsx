import type { Metadata } from "next";
import { LegalHolding } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Privacy" };

export default function Page() {
  return <LegalHolding title="Privacy" />;
}
