import { CartProvider } from "@/components/cart";
import { CartDrawer } from "@/components/CartDrawer";
import { CartReminder } from "@/components/CartReminder";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { listCategories } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const categories = await listCategories();
  return (
    <CartProvider>
      <Header categories={categories.map((c) => ({ href: c.is_all ? "/pallot" : `/kategoria/${c.slug}`, name: c.name }))} />
      <main>{children}</main>
      <Footer />
      <CartDrawer />
      <CartReminder />
    </CartProvider>
  );
}
