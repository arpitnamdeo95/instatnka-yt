import { NextResponse } from "next/server";
import {
  MICROGK_ADMIN_COOKIE,
  createAdminSessionToken,
  isMicroGkAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/microgk-admin-auth";

export async function GET() {
  const authenticated = await isMicroGkAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { password?: string };
    if (!body?.password || !verifyAdminPassword(body.password)) {
      return NextResponse.json({ error: "Incorrect admin password" }, { status: 401 });
    }
    const token = createAdminSessionToken();
    const res = NextResponse.json({ authenticated: true });
    res.cookies.set(MICROGK_ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(MICROGK_ADMIN_COOKIE);
  return res;
}
