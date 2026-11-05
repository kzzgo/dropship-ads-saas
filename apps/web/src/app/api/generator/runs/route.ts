import { NextResponse } from "next/server";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { kieModelFor, PROVIDERS } from "@/lib/ai/models";
import { launchGeneration } from "@/lib/ai/run-generation";
import type { CreateRunBody, Preset, Generation } from "@/lib/ai/types";
import { fieldErrors, parseGeneratorFields } from "@/lib/ai/schemas";
import { getUserProviderKey } from "@/lib/user-keys";


/** POST /api/generator/runs — create row + kick off Claude→kie (no await render). */
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as CreateRunBody;
  if (!body?.presetId || (body.kind !== "static" && body.kind !== "video")) {
    return NextResponse.json(
      { error: "presetId and kind ('static'|'video') required" },
      { status: 400 },
    );
  }

  const parsed = parseGeneratorFields({
    product_url: body.input?.product_url,
    format: body.input?.format,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", fields: fieldErrors(parsed.error) },
      { status: 400 },
    );
  }
  const { product_url, format } = parsed.data;
  const input = {
    ...(body.input ?? {}),
    product_url,
    format,
    aspect_ratio: format,
    ...(typeof body.source_ad_id === "string" ? { source_ad_id: body.source_ad_id } : {}),
  };

  const claudeKey = await getUserProviderKey(user.id, "claude");
  const kieKey = await getUserProviderKey(user.id, "kie");
  if (!claudeKey || !kieKey) {
    return NextResponse.json(
      {
        error: "missing_keys",
        message: "Configure Claude and kie.ai API keys in settings first.",
      },
      { status: 400 },
    );
  }

  const { data: preset, error: pErr } = await supabase
    .from("presets")
    .select("*")
    .eq("id", body.presetId)
    .eq("user_id", user.id)
    .single();
  if (pErr || !preset) {
    return NextResponse.json({ error: "preset not found" }, { status: 404 });
  }

  const model = kieModelFor(body.kind);
  const { data: generation, error: gErr } = await supabase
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
    return NextResponse.json(
      { error: gErr?.message ?? "failed to create generation" },
      { status: 500 },
    );
  }

  // Fire-and-forget after response: avoid Vercel route timeout on kie render.
  after(async () => {
    try {
      await launchGeneration({
        generation: generation as Generation,
        preset: preset as Preset,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "launch failed";
      await supabase
        .from("generations")
        .update({ status: "fail", error: message, finished_at: new Date().toISOString() })
        .eq("id", generation.id);
    }
  });

  return NextResponse.json({ generation }, { status: 202 });
}

/** GET — list own generations (historial) */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { data, error } = await supabase
    .from("generations")
    .select(
      "id, preset_id, kind, provider, model, status, credits_consumed, outputs, error, created_at, finished_at",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ generations: data });
}
