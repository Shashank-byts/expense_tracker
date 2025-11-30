import { NextRequest, NextResponse } from "next/server";
import { db, config } from "../../../../lib";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { LoginSchema, LoginInput } from "./schema";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const result = LoginSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.flatten() },
        { status: 400 },
      );
    }

    const body: LoginInput = result.data;
    const { email, password } = body;

    const existingUser = await db.query(
      `SELECT * FROM users WHERE email = $1 LIMIT 1`,
      [email],
    );

    let user = existingUser.rows[0];

    if (!user) {
      if (!body.name) {
        return NextResponse.json(
          { error: "Name is required for first-time signup" },
          { status: 400 },
        );
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const createRes = await db.query(
        `
        INSERT INTO users (email, name, password)
        VALUES ($1, $2, $3)
        RETURNING id, email, name
        `,
        [email, body.name, hashedPassword],
      );

      user = createRes.rows[0];
    } else {
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return NextResponse.json(
          { error: "Invalid password" },
          { status: 401 },
        );
      }
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      config.jwt.SECRET,
      { expiresIn: config.jwt.EXPIRES_IN },
    );

    (await cookies()).set("auth", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    await db.query(
      `
      UPDATE users SET token = $1 WHERE id = $2
      `,
      [token, user.id],
    );

    const cleanUser = {
      id: user.id,
      email: user.email,
      name: user.name,
    };

    return NextResponse.json(cleanUser);
  } catch (error) {
    console.error(error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
