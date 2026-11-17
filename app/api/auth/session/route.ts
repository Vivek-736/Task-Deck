import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { getSession } from "@/lib/cloudhike-auth";

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const tokenFromCookie = cookieStore.get("taskdeck_token")?.value;
    const authHeader = req.headers.get("authorization");
    const token =
      tokenFromCookie || (authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null);

    if (!token) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    // Validate with Cloudhike
    const sessionData = await getSession(token);
    if (!sessionData?.user) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    // Fetch user from Postgres database
    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, sessionData.user.id));

    return NextResponse.json({
      authenticated: true,
      user: dbUser || sessionData.user,
      token,
    });
  } catch (error: any) {
    console.error("Session check error:", error);
    return NextResponse.json({ authenticated: false, user: null });
  }
}

export async function POST(req: NextRequest) {
  // Sign-out
  try {
    const cookieStore = await cookies();
    cookieStore.delete("taskdeck_token");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}