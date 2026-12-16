import { NextResponse } from "next/server";
import { getDueRevisionIdsServer } from "@/lib/microgk-db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const anonId = searchParams.get("anonId") || "";
  if (!anonId) {
    return NextResponse.json({ dueQuestionIds: [] });
  }
  const dueQuestionIds = await getDueRevisionIdsServer(anonId);
  return NextResponse.json({ dueQuestionIds });
}
