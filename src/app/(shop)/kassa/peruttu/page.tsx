import Link from "next/link";
import type { Metadata } from "next";
import { handlePaymentResult } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Maksu peruttu", robots: { index: false } };

export default async function Peruttu({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await handlePaymentResult(new URLSearchParams(await searchParams));
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="font-display text-5xl tracking-tight">Maksu keskeytyi</h1>
      <p className="mt-4 text-lg text-muted">Mitään ei veloitettu. Ostoskorisi on tallessa, joten voit yrittää uudelleen tai valita toisen maksutavan.</p>
      <Link href="/kassa" className="mt-8 inline-block rounded-full bg-ink px-7 py-3.5 font-semibold text-white">Takaisin kassalle</Link>
    </div>
  );
}
