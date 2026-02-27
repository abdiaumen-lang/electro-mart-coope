import { NextResponse } from "next/server";

import { deleteProduct, getProductById, updateProduct } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const product = getProductById(Number(id));
  if (!product) return NextResponse.json({ message: "PRODUCT_NOT_FOUND" }, { status: 404 });
  return NextResponse.json(product);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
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
    const ok = updateProduct(Number(id), input);
    if (!ok) return NextResponse.json({ message: "PRODUCT_NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "UNKNOWN_ERROR";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function DELETE(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const ok = deleteProduct(Number(id));
  if (!ok) return NextResponse.json({ message: "PRODUCT_NOT_FOUND" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
