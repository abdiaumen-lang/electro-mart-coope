import { NextResponse } from "next/server";

import { listProducts } from "@/lib/db";

export const runtime = "nodejs";

export function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? undefined;
  const category = url.searchParams.get("category") ?? undefined;
  const limitRaw = url.searchParams.get("limit");
  const limit = limitRaw ? Number(limitRaw) : undefined;

  const products = listProducts({ q, category, limit: limit && Number.isFinite(limit) ? Math.floor(limit) : 200 });
  return NextResponse.json({ products });
}
