import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { pgUuid } from "@/lib/validation";

const DeleteDeviceSchema = z.object({
  deviceId: pgUuid(),
});

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: devices } = await supabase
    .from("devices")
    .select("id, label, last_seen_at")
    .eq("user_id", user.id)
    .order("last_seen_at", { ascending: false });

  return NextResponse.json({ devices: devices || [] });
}

export async function DELETE(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = DeleteDeviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid device ID" }, { status: 400 });
  }

  await supabase
    .from("devices")
    .delete()
    .eq("id", parsed.data.deviceId)
    .eq("user_id", user.id);

  return NextResponse.json({ ok: true });
}
