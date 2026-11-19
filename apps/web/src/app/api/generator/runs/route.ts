import { NextResponse } from "next/server";
import { after } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { kieModelFor, PROVIDERS } from "@/lib/ai/models";
import { launchGeneration } from "@/lib/ai/run-generation";
import type { CreateRunBody, Preset, Generation } from "@/lib/ai/types";
import { fieldErrors, parseGeneratorFields, runInputExtrasSchema, RUN_INPUT_MAX_BYTES } from "@/lib/ai/schemas";
import { launchFailureCode } from "@/lib/ai/error-codes";
import { getUserProviderKey } from "@/lib/user-keys";
import { apiError } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";


/** POST /api/generator/runs — create row + kick off Claude→kie (no await render). */
export async function POST(req: Request) {
  const log = createRequestLogger(req, "api/generator/runs:POST");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("unauthorized", log);
  }
  log.setUser(user.id);

  let body: CreateRunBody;
  try {
    body = (await req.json()) as CreateRunBody;
  } catch {
    return apiError("invalid_json", log);
  }
  const fieldsErr: Record<string, string> = {};
  if (!body?.presetId) fieldsErr.presetId = "presetId requerido";
  if (body?.kind !== "static" && body?.kind !== "video") {
    fieldsErr.kind = "kind debe ser 'static' o 'video'";
  }
  if (Object.keys(fieldsErr).length > 0) {
    return apiError("validation_failed", log, { fields: fieldsErr });
  }

  const rawInput =
    body.input && typeof body.input === "object" && !Array.isArray(body.input) ? body.input : {};
  const parsed = parseGeneratorFields({
    product_url: rawInput.product_url,
    format: rawInput.format,
  });
  if (!parsed.success) {
    return apiError("validation_failed", log, { fields: fieldErrors(parsed.error) });
  }
  const extras = runInputExtrasSchema.safeParse(rawInput);
  if (!extras.success) {
    return apiError("validation_failed", log, { fields: fieldErrors(extras.error) });
  }
  // body.source_ad_id va fuera de `input`, así que no pasa por runInputExtrasSchema: mismo tope (100).
  if (
    body.source_ad_id !== undefined &&
    (typeof body.source_ad_id !== "string" || body.source_ad_id.length > 100)
  ) {
    return apiError("validation_failed", log, {
      fields: { source_ad_id: "source_ad_id inválido (máx. 100 caracteres)" },
    });
  }
  const { product_url, format } = parsed.data;
  // Lista blanca: nada de spread del input crudo (cualquier clave extra acabaría en generations.input).
  const input = {
    ...extras.data,
    ...(product_url ? { product_url } : {}),
    format,
    aspect_ratio: format,
    ...(typeof body.source_ad_id === "string" ? { source_ad_id: body.source_ad_id } : {}),
  };
  if (Buffer.byteLength(JSON.stringify(input)) > RUN_INPUT_MAX_BYTES) {
    return apiError("validation_failed", log, { fields: { input: "input demasiado grande (máx. 16 KB)" } });
  }

  const claudeKey = await getUserProviderKey(user.id, "claude");
  const kieKey = await getUserProviderKey(user.id, "kie");
  if (!claudeKey || !kieKey) {
    return apiError("missing_keys", log);
  }

  const { data: preset, error: pErr } = await supabase
    .from("presets")
    .select("*")
    .eq("id", body.presetId)
    .eq("user_id", user.id)
    .single();
  if (pErr || !preset) {
    return apiError("not_found", log);
  }

  const model = kieModelFor(body.kind);
  // 0017: authenticated ya no tiene INSERT/UPDATE en generations; se escribe con service client
  // (tras getUser + comprobación de propiedad del preset arriba).
  const admin = createServiceClient();
  const { data: generation, error: gErr } = await admin
    .from("generations")
    .insert({
      user_id: user.id,
      preset_id: preset.id,
      kind: body.kind,
      provider: PROVIDERS.kie,
      model,
      status: "waiting",
      input,
    })
    .select("*")
    .single();

  if (gErr || !generation) {
    return apiError("internal_error", log, { cause: gErr?.message ?? "failed to create generation" });
  }

  // Fire-and-forget after response: avoid Vercel route timeout on kie render.
  after(async () => {
    try {
      await launchGeneration({
        generation: generation as Generation,
        preset: preset as Preset,
      });
    } catch (err) {
      log.error("launch_failed", err, { generationId: generation.id });
      await admin
        .from("generations")
        .update({ status: "fail", error: launchFailureCode(err), finished_at: new Date().toISOString() })
        .eq("id", generation.id);
    }
  });

  return NextResponse.json({ generation }, { status: 202 });
}

/** GET — list own generations (historial) */
export async function GET(req: Request) {
  const log = createRequestLogger(req, "api/generator/runs:GET");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("unauthorized", log);
  }
  log.setUser(user.id);
  const { data, error } = await supabase
    .from("generations")
    .select(
      "id, preset_id, kind, provider, model, status, credits_consumed, outputs, error, created_at, finished_at",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) {
    return apiError("internal_error", log, { cause: error.message });
  }
  return NextResponse.json({ generations: data });
}
