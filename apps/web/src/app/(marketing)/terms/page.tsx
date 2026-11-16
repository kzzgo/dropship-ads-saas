import type { Metadata } from "next";
import { LegalHolding } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Terms", robots: { index: false, follow: true } };

export default function Page() {
  return <LegalHolding title="Terms" />;
}
