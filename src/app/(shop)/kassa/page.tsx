import type { Metadata } from "next";
import { Checkout } from "@/components/Checkout";
import { isPaytrailTestMode } from "@/lib/paytrail";

export const metadata: Metadata = { title: "Kassa", robots: { index: false } };

export default function KassaPage() {
  return <Checkout testMode={isPaytrailTestMode} />;
}
