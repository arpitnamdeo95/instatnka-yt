import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getVideoProvider } from "@/lib/video/provider";
import { DEMO_SINGLE_COURSE } from "@/lib/course-data";

export async function POST(req: NextRequest) {
  try {
    const { partId } = await req.json();
    if (!partId) {
      return NextResponse.json({ error: "Missing partId" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
      const allParts = DEMO_SINGLE_COURSE.chapters.flatMap((c) => c.parts);
      const part = allParts.find((p) => p.id === partId);
      if (!part) {
        return NextResponse.json({ error: "Part not found" }, { status: 404 });
      }
      const signed = getVideoProvider().getSignedPlaybackUrl(part.videoId);
      return NextResponse.json({
        ...signed,
        streamToken: crypto.randomUUID(),
        watermarkLabel: "Demo Student • ****4321",
      });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const admin = createAdminClient();
    const { data: part } = await admin
      .from("parts")
      .select("*")
      .eq("id", partId)
      .single();

    if (!part) {
      return NextResponse.json({ error: "Part not found" }, { status: 404 });
    }

    if (!part.is_free_preview) {
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const { data: purchase } = await admin
        .from("course_purchases")
        .select("id, expires_at")
        .eq("user_id", user.id)
        .eq("course_id", part.course_id)
        .eq("status", "active")
        .single();

      const { data: profile } = await admin
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      const isAdmin = profile?.role === "admin";
      const isExpired =
        purchase?.expires_at && new Date(purchase.expires_at).getTime() < Date.now();

      if (!isAdmin && (!purchase || isExpired)) {
        return NextResponse.json({ error: "Course access required" }, { status: 403 });
      }
    }

    const streamToken = crypto.randomUUID();
    let watermarkLabel = "Preview • Guest";

    if (user) {
      await admin.from("active_streams").upsert(
        {
          user_id: user.id,
          session_token: streamToken,
          device_label: req.headers.get("user-agent")?.slice(0, 80) || "Browser",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

      const { data: profile } = await admin
        .from("profiles")
        .select("name, phone, email")
        .eq("id", user.id)
        .single();

      const tail = profile?.phone
        ? profile.phone.slice(-4)
        : (profile?.email || user.email || "0000").slice(0, 4);
      watermarkLabel = `${profile?.name || "Student"} • ****${tail}`;
    }

    const signed = getVideoProvider().getSignedPlaybackUrl(part.video_id);
    return NextResponse.json({
      ...signed,
      streamToken,
      watermarkLabel,
    });
  } catch {
    return NextResponse.json({ error: "Failed to issue playback URL" }, { status: 500 });
  }
}
