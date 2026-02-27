import { NextResponse } from "next/server";

import { createOrder, listOrders } from "@/lib/db";
import type { OrderStatus } from "@/lib/types";

export const runtime = "nodejs";

export function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? undefined;
  const wilayaCodeRaw = url.searchParams.get("wilayaCode");
  const statusRaw = url.searchParams.get("status");

  const wilayaCode = wilayaCodeRaw ? Number(wilayaCodeRaw) : undefined;
  const status = statusRaw ? (statusRaw.toUpperCase() as OrderStatus) : undefined;

  const orders = listOrders({
    q,
    wilayaCode: wilayaCode && Number.isFinite(wilayaCode) ? wilayaCode : undefined,
    status,
    limit: 500,
  });

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const input = body as Partial<{
      customerName: string;
      phone: string;
      wilayaCode: number;
      commune: string;
      items: Array<{ productId: number; quantity: number }>;
    }>;

    const created = createOrder({
      customerName: input.customerName ?? "",
      phone: input.phone ?? "",
      wilayaCode: Number(input.wilayaCode),
      commune: input.commune ?? "",
      items: Array.isArray(input.items) ? input.items.map(i => ({ productId: Number(i.productId), quantity: Number(i.quantity) })) : [],
    });

    return NextResponse.json(
      {
        orderId: created.id,
        total: created.total,
        shipping: created.shipping,
        estimatedTime: created.estimatedTime,
      },
      { status: 201 },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "UNKNOWN_ERROR";
    return NextResponse.json({ message }, { status: 400 });
  }
}
