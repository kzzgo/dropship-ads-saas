import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { syncGenerationFromKie } from "@/lib/ai/run-generation";
import { verifyKieWebhookToken } from "@/lib/ai/kie-webhook-token";
import { apiError } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";
import { clientIp, createRateLimiter } from "@/lib/server/rate-limit";
import { kieWebhookBodySchema, kieWebhookQuerySchema } from "@/lib/server/schemas";

const MAX_BODY_BYTES = 65_536; // 64 KiB

/**
 * Límites in-memory (por instancia serverless: no son globales y se reinician en cold start;
 * freno básico, no garantía). Buckets separados para que un atacante no pueda agotar el
 * de las peticiones válidas:
 *  - fallos de auth por IP (`fail:<ip>`, o `fail:unknown` sin cabeceras de IP): 30/min.
 *    Solo cuenta peticiones NO autenticadas; las válidas nunca se cuentan aquí.
 *  - peticiones válidas por generación (`ok:<generationId>`): 20/min, frena replays.
 */
const isFailLimited = createRateLimiter(30, 60_000);
const isOkLimited = createRateLimiter(20, 60_000);

/**
 * kie callBackUrl target, autenticado con
 * ?generationId=<uuid>&token=<HMAC-SHA256(secret, "kie-webhook:" + generationId)>.
 * La respuesta de éxito es uniforme: no revela si la generación/taskId existe.
 */
export async function POST(req: Request) {
  const log = createRequestLogger(req, "api/generator/webhooks/kie:POST");

  const declared = req.headers.get("content-length");
  if (declared !== null && Number(declared) > MAX_BODY_BYTES) {
    return apiError("payload_too_large", log);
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
    // Solo los fallos de auth consumen el bucket por IP (o `unknown`).
    if (isFailLimited(`fail:${clientIp(req)}`)) {
      return apiError("rate_limited", log);
    }
    return apiError("unauthorized", log);
  }
  const { generationId } = query.data;

  // HMAC válido: nunca depende del bucket por IP/unknown, solo del límite por generación.
  if (isOkLimited(`ok:${generationId}`)) {
    return apiError("rate_limited", log);
  }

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
