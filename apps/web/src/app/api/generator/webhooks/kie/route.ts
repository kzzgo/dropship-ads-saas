import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { syncGenerationFromKie } from "@/lib/ai/run-generation";
import { verifyKieWebhookToken } from "@/lib/ai/kie-webhook-token";
import { apiError } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";
import { clientIp, createRateLimiter } from "@/lib/server/rate-limit";
import { kieWebhookBodySchema, kieWebhookQuerySchema } from "@/lib/server/schemas";

// Máx. 60 peticiones/min por IP (in-memory, por instancia; ver rate-limit.ts).
const isRateLimited = createRateLimiter(60, 60_000);

/**
 * kie callBackUrl target, autenticado con ?generationId=<uuid>&token=<HMAC-SHA256(secret, generationId)>.
 * La respuesta de éxito es uniforme: no revela si la generación/taskId existe.
 */
export async function POST(req: Request) {
  const log = createRequestLogger(req, "api/generator/webhooks/kie:POST");

  if (isRateLimited(clientIp(req))) {
    return apiError("rate_limited", log);
  }

  const secret = process.env.KIE_WEBHOOK_SECRET;
  const url = new URL(req.url);
  const query = kieWebhookQuerySchema.safeParse({
    generationId: url.searchParams.get("generationId"),
    token: url.searchParams.get("token"),
  });
  if (
    !secret ||
    !query.success ||
    !verifyKieWebhookToken(query.data.generationId, query.data.token, secret)
  ) {
    return apiError("unauthorized", log);
  }
  const { generationId } = query.data;

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return apiError("invalid_json", log);
  }
  const body = kieWebhookBodySchema.safeParse(json);
  if (!body.success) {
    return apiError("validation_failed", log);
  }
  const { taskId } = body.data;

  try {
    const supabase = createServiceClient();
    const { data: row } = await supabase
      .from("generations")
      .select("id")
      .eq("id", generationId)
      .eq("kie_task_id", taskId)
      .maybeSingle();

    if (row) {
      await syncGenerationFromKie(row.id);
    }
  } catch (err) {
    return apiError("internal_error", log, { cause: err });
  }

  return NextResponse.json({ ok: true });
}
