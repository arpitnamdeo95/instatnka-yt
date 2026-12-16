import { NextResponse } from "next/server";
import { listPublishedModules } from "@/lib/microgk-db";

export async function GET() {
  const data = await listPublishedModules();
  return NextResponse.json(data);
}
