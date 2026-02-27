export type Product = {
  id: number;
  title: string;
  description: string | null;
  title_fr?: string | null;
  title_ar?: string | null;
  description_fr?: string | null;
  description_ar?: string | null;
  price: number;
  discount_price: number | null;
  image: string | null;
  category: string | null;
};

export type Wilaya = {
  code: number;
  name: string;
  shipping_cost: number;
  estimated_time: string;
  is_active: 0 | 1;
};

export type Commune = {
  id: number;
  wilaya_code: number;
  name_en: string;
  name_ar: string;
  zip_code: string;
  is_active: 0 | 1;
};

export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type Order = {
  id: string;
  customer_name: string;
  phone: string;
  wilaya_code: number | null;
  commune: string | null;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
};

export type OrderItem = {
  id: number;
  order_id: string;
  product_id: number;
  quantity: number;
  price_at_time: number;
};
