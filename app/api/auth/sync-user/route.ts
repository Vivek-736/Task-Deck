import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, email, image, provider, token } = body;

    if (!id || !email) {
      return NextResponse.json(
        { error: "Missing required user id or email" },
        { status: 400 }
      );
    }

    // Upsert user into CloudHike PostgreSQL database via Drizzle
    const [savedUser] = await db
      .insert(users)
      .values({
        id,
        name: name || null,
        email,
        image: image || null,
        provider: provider || "email",
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          name: name || null,
          image: image || null,
          updatedAt: new Date(),
        },
      })
      .returning();

    // Set HTTP-only cookie for secure session persistence
    const cookieStore = await cookies();
    if (token) {
      cookieStore.set("taskdeck_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    return NextResponse.json({
      success: true,
      user: savedUser,
    });
  } catch (error: any) {
    console.error("Error syncing user to database:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}