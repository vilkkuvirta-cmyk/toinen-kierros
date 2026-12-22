/** mint = 5A/4A, good = 3A, practice = 2A/1A */
export type Grade = "mint" | "good" | "practice";
export type Level = "matala" | "keskitaso" | "korkea";
export type Feel = "pehmeä" | "keskitaso" | "kova";

export interface Variant {
  id: string;
  product_id: string;
  label: string;
  pack_size: number;
  price_cents: number;
  compare_at_cents: number | null;
  stock: number;
  sku: string | null;
  sort_order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  model: string;
  grade: Grade;
  short_description: string;
  description: string;
  condition_notes: string;
  cover_material: string | null;
  construction_pieces: number | null;
  compression: number | null;
  spin: Level | null;
  launch: Level | null;
  feel: Feel | null;
  color: string;
  model_year: number | null;
  dimples: number | null;
  swing_speed: string | null;
  player_level: string | null;
  new_price_per_ball_cents: number | null;
  features: string[];
  images: string[];
  is_published: boolean;
  featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  variants: Variant[];
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  /** "Kaikki golfpallot": sisältää aina kaikki tuotteet */
  is_all: boolean;
  is_visible: boolean;
  sort_mode: "auto" | "manual";
  sort_order: number;
}

export interface ProductCategory {
  product_id: string;
  category_id: string;
  position: number | null;
}

export interface Order {
  id: string;
  order_number: number;
  status: "pending" | "paid" | "shipped" | "cancelled" | "refunded";
  email: string;
  phone: string | null;
  first_name: string;
  last_name: string;
  address: string;
  postal_code: string;
  city: string;
  shipping_method: string;
  shipping_cents: number;
  subtotal_cents: number;
  total_cents: number;
  stamp: string;
  paytrail_transaction_id: string | null;
  payment_provider: string | null;
  paid_at: string | null;
  shipped_at: string | null;
  tracking_code: string | null;
  admin_note: string | null;
  needs_attention: boolean;
  created_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  name: string;
  variant_label: string;
  unit_price_cents: number;
  quantity: number;
}
