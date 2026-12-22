import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { listCategories } from "@/lib/products";
import { Catalog } from "@/components/Catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return (await listCategories()).find((c) => c.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find(params);
  return c ? { title: `${c.name} – Käytetyt golfpallot`, description: `Käytetyt ${c.name} -golfpallot laatuluokiteltuina: 5A/4A ja 3A. Pesty, lajiteltu ja käsin tarkastettu.` } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const c = await find(params);
  if (!c) notFound();
  if (c.is_all) redirect("/pallot");
  return <Catalog category={c} basePath={`/kategoria/${c.slug}`} sp={await searchParams} />;
}
