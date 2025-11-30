import { NextRequest, NextResponse } from "next/server";
import { db, config } from "../../../lib";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { CreateExpenseSchema, CreateExpenseInput } from "./schema";

export async function POST(request: NextRequest) {
  try {
    const token = (await cookies()).get("auth")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    let userId: number;
    try {
      const payload = jwt.verify(token, config.jwt.SECRET) as {
        userId: number;
      };
      userId = payload.userId;
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const json = await request.json();
    const result = CreateExpenseSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.flatten() },
        { status: 400 },
      );
    }

    const body: CreateExpenseInput = result.data;

    const values = [userId, body.title, body.amount, body.category];

    const response = await db.query(
      `
        INSERT INTO expenses (user_id, title, amount, category)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `,
      values,
    );

    return NextResponse.json(response.rows[0]);
  } catch (error) {
    console.error(error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function GET() {
  try {
    const token = (await cookies()).get("auth")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    let userId: number;

    try {
      const payload = jwt.verify(token, config.jwt.SECRET) as {
        userId: number;
      };
      userId = payload.userId;
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const query = `SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC`;
    const response = await db.query(query, [userId]);

    return NextResponse.json(response.rows);
  } catch (error) {
    console.error(error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
