import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json()) as unknown;
  const { password } = (body as { password?: string }) ?? {};
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected) {
    return NextResponse.json({ message: "ADMIN_PASSWORD_NOT_SET" }, { status: 500 });
  }
  if ((password ?? "") !== expected) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set("admin_session", "1", {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
  });
  return res;
}
