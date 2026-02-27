import { NextResponse } from "next/server";

import { createProduct, listProducts } from "@/lib/db";

export const runtime = "nodejs";

export function GET() {
  const products = listProducts({ limit: 500 });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const input = body as Partial<{
      title: string;
      title_fr: string | null;
      title_ar: string | null;
      description: string | null;
      description_fr: string | null;
      description_ar: string | null;
      price: number;
      discount_price: number | null;
      image: string | null;
      category: string | null;
    }>;
    if (!input.title || typeof input.price !== "number") {
      return NextResponse.json({ message: "TITLE_AND_PRICE_REQUIRED" }, { status: 400 });
    }
    const id = createProduct({
      title: input.title,
      title_fr: input.title_fr ?? null,
      title_ar: input.title_ar ?? null,
      description: input.description ?? null,
      description_fr: input.description_fr ?? null,
      description_ar: input.description_ar ?? null,
      price: input.price,
      discount_price: input.discount_price ?? null,
      image: input.image ?? null,
      category: input.category ?? null,
    });
    return NextResponse.json({ id });
  } catch (e) {
    const message = e instanceof Error ? e.message : "UNKNOWN_ERROR";
    return NextResponse.json({ message }, { status: 400 });
  }
}
