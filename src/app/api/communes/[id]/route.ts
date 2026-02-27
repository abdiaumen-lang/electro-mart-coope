import { NextRequest, NextResponse } from "next/server";

import { updateCommuneActive } from "@/lib/db";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id: idRaw } = await context.params;
    const id = Number(idRaw);
    if (!Number.isFinite(id)) return NextResponse.json({ message: "ID_INVALID" }, { status: 400 });

    const body = (await request.json()) as unknown;
    const input = body as Partial<{ isActive: boolean }>;
    if (typeof input.isActive !== "boolean") {
      return NextResponse.json({ message: "IS_ACTIVE_REQUIRED" }, { status: 400 });
    }

    const ok = updateCommuneActive(id, input.isActive);
    if (!ok) return NextResponse.json({ message: "COMMUNE_NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "UNKNOWN_ERROR";
    return NextResponse.json({ message }, { status: 400 });
  }
}

