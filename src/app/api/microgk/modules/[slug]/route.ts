import { NextResponse } from "next/server";
import { getModuleAndQuestions } from "@/lib/microgk-db";
import { getServerMicroGkAccess } from "@/lib/microgk-entitlement";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const access = await getServerMicroGkAccess();

  const result = await getModuleAndQuestions(slug, access.hasFullAccess);
  if (!result.module) {
    return NextResponse.json({ error: "Module not found" }, { status: 404 });
  }
  if (result.locked) {
    return NextResponse.json(
      {
        module: result.module,
        locked: true,
        questions: [],
        error: "Full access required for this module.",
      },
      { status: 403 }
    );
  }
  return NextResponse.json(result);
}
