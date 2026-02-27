import { NextRequest, NextResponse } from "next/server";

import { getOrderById, updateOrderStatus } from "@/lib/db";
import type { OrderStatus } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(_: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const data = getOrderById(id);
  if (!data) return NextResponse.json({ message: "ORDER_NOT_FOUND" }, { status: 404 });
  return NextResponse.json(data);
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as unknown;
    const input = body as Partial<{ status: string }>;
    const status = (input.status ?? "").toUpperCase() as OrderStatus;
    if (!status) return NextResponse.json({ message: "STATUS_REQUIRED" }, { status: 400 });

    const ok = updateOrderStatus(id, status);
    if (!ok) return NextResponse.json({ message: "ORDER_NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "UNKNOWN_ERROR";
    return NextResponse.json({ message }, { status: 400 });
  }
}
