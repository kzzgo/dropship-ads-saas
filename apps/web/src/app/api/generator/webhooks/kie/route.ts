import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { syncGenerationFromKie } from "@/lib/ai/run-generation";
import { apiError } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";


/**
 * Optional kie callBackUrl target.
 * Payload shape varies; we key off data.taskId and re-sync via recordInfo.
 */
export async function POST(req: Request) {
  const log = createRequestLogger(req, "api/generator/webhooks/kie:POST");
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
    return apiError("internal_error", log, { cause: err });
  }

  return NextResponse.json({ ok: true, matched: true });
}
