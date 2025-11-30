import { NextResponse } from "next/server";
import { db } from "../../../../lib";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const token = (await cookies()).get("auth")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = jwt.decode(token) as {
      id: string;
      email: string;
      name: string;
    };

    await db.query(
      `
      UPDATE users SET token = NULL WHERE id = $1
      `,
      [user.id],
    );

    return NextResponse.json(
      { message: "Logged out successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
