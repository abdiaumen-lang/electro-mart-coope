import { NextResponse } from "next/server";

import { getCommuneStats, listCommunes } from "@/lib/db";

export const runtime = "nodejs";

export function GET(request: Request) {
  const url = new URL(request.url);
  const wilayaCodeRaw = url.searchParams.get("wilayaCode");
  const q = url.searchParams.get("q") ?? undefined;
  const showActiveRaw = url.searchParams.get("showActive");
  const showInactiveRaw = url.searchParams.get("showInactive");
  const limitRaw = url.searchParams.get("limit");
  const offsetRaw = url.searchParams.get("offset");

  const wilayaCode = wilayaCodeRaw ? Number(wilayaCodeRaw) : NaN;
  if (!Number.isFinite(wilayaCode)) {
    return NextResponse.json({ message: "WILAYA_REQUIRED" }, { status: 400 });
  }

  const showActive = showActiveRaw == null ? true : showActiveRaw === "1" || showActiveRaw === "true";
  const showInactive = showInactiveRaw == null ? true : showInactiveRaw === "1" || showInactiveRaw === "true";
  const limit = limitRaw ? Number(limitRaw) : undefined;
  const offset = offsetRaw ? Number(offsetRaw) : undefined;

  const { rows, total } = listCommunes({
    wilayaCode,
    q,
    showActive,
    showInactive,
    limit: limit && Number.isFinite(limit) ? limit : undefined,
    offset: offset && Number.isFinite(offset) ? offset : undefined,
  });

  const stats = getCommuneStats(wilayaCode);

  return NextResponse.json({ communes: rows, total, stats });
}

