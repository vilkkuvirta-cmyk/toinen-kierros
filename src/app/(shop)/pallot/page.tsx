import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listCategories } from "@/lib/products";
import { Catalog } from "@/components/Catalog";

export const metadata: Metadata = { title: "Kaikki golfpallot" };

export default async function AllProducts({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const category = (await listCategories()).find((c) => c.is_all);
  if (!category) notFound();
  return <Catalog category={category} basePath="/pallot" sp={await searchParams} />;
}
