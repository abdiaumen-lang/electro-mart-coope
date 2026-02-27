import { NextResponse } from "next/server";

import { listWilayas } from "@/lib/db";

export const runtime = "nodejs";

export function GET() {
  const wilayas = listWilayas();
  return NextResponse.json({ wilayas });
}
