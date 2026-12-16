import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { ADMIN_NAMES, OWNER_NAMES } from "@/lib/constants";
import { createSessionToken, SESSION_COOKIE_NAME, SESSION_MAX_AGE } from "@/lib/session";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name : "";
  const password = typeof body?.password === "string" ? body.password : "";

  const isOwner = (OWNER_NAMES as readonly string[]).includes(name);
  const isAdmin = (ADMIN_NAMES as readonly string[]).includes(name);

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Unknown name selected." }, { status: 400 });
  }

  const hash = isOwner ? process.env.OWNER_PASSWORD_HASH : process.env.ADMIN_PASSWORD_HASH;
  if (!hash) {
    return NextResponse.json(
      { error: "Server is missing password configuration." },
      { status: 500 },
    );
  }

  const valid = await bcrypt.compare(password, hash);
  if (!valid) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  const token = await createSessionToken({ role: isOwner ? "owner" : "admin", name });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  return NextResponse.json({ ok: true, role: isOwner ? "owner" : "admin", name });
}
