import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json()) as unknown;
  const { locale } = (body as { locale?: string }) ?? {};
  if (!locale || !["ar", "fr"].includes(locale)) {
    return NextResponse.json({ message: "INVALID_LOCALE" }, { status: 400 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set("locale", locale, { httpOnly: false, path: "/", sameSite: "lax" });
  return res;
}
