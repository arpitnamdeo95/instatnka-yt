import { NextResponse } from "next/server";
import { z } from "zod";
import { upsertGuestAttemptServer } from "@/lib/microgk-db";

const AttemptSchema = z.object({
  anonId: z.string().min(4).max(120),
  questionId: z.string().min(1).max(120),
  selectedOption: z.number().int().min(0).max(3).optional(),
  isCorrect: z.boolean().optional(),
  recallStatus: z.enum(["knew", "missed"]).optional(),
  utm: z.record(z.string(), z.string()).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = AttemptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid attempt payload" },
        { status: 400 }
      );
    }
    const result = await upsertGuestAttemptServer(parsed.data);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
