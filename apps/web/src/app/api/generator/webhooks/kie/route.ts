import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { syncGenerationFromKie } from "@/lib/ai/run-generation";

export const runtime = "nodejs";

/**
 * Optional kie callBackUrl target.
 * Payload shape varies; we key off data.taskId and re-sync via recordInfo.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    data?: { taskId?: string };
    taskId?: string;
  } | null;

  const taskId = body?.data?.taskId ?? body?.taskId;
  if (!taskId) {
    return NextResponse.json({ error: "missing taskId" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data: row } = await supabase
    .from("generations")
    .select("id")
    .eq("kie_task_id", taskId)
    .maybeSingle();

  if (!row) {
    return NextResponse.json({ ok: true, matched: false });
  }

  try {
    await syncGenerationFromKie(row.id);
  } catch (err) {
    const message = err instanceof Error ? err.message : "sync failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, matched: true });
}
