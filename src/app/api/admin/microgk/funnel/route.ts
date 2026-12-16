import { NextResponse } from "next/server";
import { isMicroGkAdminAuthenticated } from "@/lib/microgk-admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  if (!(await isMicroGkAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const empty = {
    landed: 0,
    answeredQ1: 0,
    finishedSample: 0,
    openedCheckout: 0,
    paid: 0,
  };

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("mgk_funnel_events")
      .select("anon_id, event_name");

    if (error || !data) {
      return NextResponse.json(empty);
    }

    const byEvent = (name: string) =>
      new Set(data.filter((r) => r.event_name === name).map((r) => String(r.anon_id))).size;

    return NextResponse.json({
      landed: byEvent("ViewContent") || byEvent("PageView"),
      answeredQ1: byEvent("AnsweredQ1"),
      finishedSample: byEvent("SampleCompleted"),
      openedCheckout: byEvent("InitiateCheckout"),
      paid: byEvent("Purchase"),
    });
  } catch {
    return NextResponse.json(empty);
  }
}
