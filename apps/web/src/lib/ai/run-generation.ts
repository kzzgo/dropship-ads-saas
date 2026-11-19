import { createClaudeMessage, extractToolUses, type ClaudeMessage } from "./claude";
import { createKieTask, getKieTaskDetails } from "./kie";
import { kieModelFor, PROVIDERS } from "./models";
import { copyResultsToStorage, UnsupportedMediaTypeError } from "./storage";
import { scrubText, writeLog } from "../server/log";
import { toolsForKind } from "./tools";
import type { Generation, GenerationStatus, Preset } from "./types";
import { getUserProviderKey } from "../user-keys";
import { createServiceClient } from "../supabase/server";

function publicAppUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.VERCEL_URL?.replace(/\/$/, "") ||
    ""
  );
}

/** Builds the Claude orchestration prompt; product_url/format reach the plan here. */
export function buildGenerationPrompt(opts: {
  kind: "static" | "video";
  preset: Pick<Preset, "name" | "frontmatter" | "content">;
  input: Record<string, unknown>;
}): { system: string; userMsg: string } {
  const { kind, preset, input } = opts;
  const format = typeof input.format === "string" ? input.format : undefined;
  const productUrl = typeof input.product_url === "string" ? input.product_url : undefined;
  const system = [
    "You are an ad creative orchestrator.",
    "Read the preset and product inputs, then call exactly one kie tool to start generation.",
    "Do not invent results; only call the tool.",
    `Preset name: ${preset.name}`,
    `Preset frontmatter: ${JSON.stringify(preset.frontmatter)}`,
  ].join("\n");
  const userMsg = [
    "Preset body:",
    preset.content,
    "",
    "Run input:",
    JSON.stringify(input, null, 2),
    "",
    ...(productUrl ? [`Product URL: ${productUrl}`] : []),
    ...(format ? [`Format: ${format}. Use aspect_ratio "${format}" in the kie tool call.`] : []),
    `Kind: ${kind}. Call the appropriate kie tool once.`,
  ].join("\n");
  return { system, userMsg };
}

/**
 * After POST creates the row: Claude tool-calls kie createTask (no waiting for render).
 * Returns updated kie_task_id / status. Polling happens on GET or webhook.
 */
export async function launchGeneration(opts: {
  generation: Generation;
  preset: Preset;
}): Promise<{ kie_task_id: string; model: string; status: GenerationStatus }> {
  const { generation, preset } = opts;
  const userId = generation.user_id;

  const claudeKey = await getUserProviderKey(userId, "claude");
  const kieKey = await getUserProviderKey(userId, "kie");
  if (!claudeKey || !kieKey) {
    throw new Error(
      "Missing API keys. Configure Claude and kie.ai keys in settings.",
    );
  }

  const kind = generation.kind;
  const defaultModel = kieModelFor(kind);
  const callbackBase = publicAppUrl();
  const callBackUrl = callbackBase
    ? `${callbackBase}/api/generator/webhooks/kie`
    : undefined;

  const { system, userMsg } = buildGenerationPrompt({ kind, preset, input: generation.input });

  const messages: ClaudeMessage[] = [{ role: "user", content: userMsg }];
  const first = await createClaudeMessage({
    apiKey: claudeKey,
    system,
    messages,
    tools: toolsForKind(kind),
  });

  const uses = extractToolUses(first.content);
  if (uses.length === 0) {
    throw new Error("Claude did not call a kie tool");
  }

  const tool = uses[0]!;
  let model = defaultModel;
  let input: Record<string, unknown> = { ...tool.input };

  if (tool.name === "kie_create_image") {
    model =
      typeof tool.input.model === "string" && tool.input.model
        ? tool.input.model
        : defaultModel;
    const { model: _m, ...rest } = tool.input;
    input = rest;
  } else if (tool.name === "kie_create_video") {
    model =
      typeof tool.input.model === "string" && tool.input.model
        ? tool.input.model
        : defaultModel;
    const { model: _m, ...rest } = tool.input;
    input = rest;
  } else {
    throw new Error(`Unexpected tool: ${tool.name}`);
  }

  const format = typeof generation.input?.format === "string" ? generation.input.format : null;
  if (format) input = { ...input, aspect_ratio: format };

  const { taskId } = await createKieTask(kieKey, {
    model,
    input,
    callBackUrl,
  });

  const supabase = createServiceClient();
  await supabase
    .from("generations")
    .update({
      kie_task_id: taskId,
      model,
      provider: PROVIDERS.kie,
      status: "waiting" satisfies GenerationStatus,
      claude_plan: {
        tool: tool.name,
        input: tool.input,
        claude_message_id: first.id,
      },
    })
    .eq("id", generation.id);

  return { kie_task_id: taskId, model, status: "waiting" };
}

/** Sync our row from kie recordInfo; on success copy media to Storage. */
export async function syncGenerationFromKie(generationId: string): Promise<Generation> {
  const supabase = createServiceClient();
  const { data: row, error } = await supabase
    .from("generations")
    .select("*")
    .eq("id", generationId)
    .single();
  if (error || !row) throw new Error(error?.message ?? "generation not found");

  const generation = row as Generation;
  if (generation.status === "success" || generation.status === "fail") {
    return generation;
  }
  if (!generation.kie_task_id) {
    return generation;
  }

  const kieKey = await getUserProviderKey(generation.user_id, "kie");
  if (!kieKey) throw new Error("Missing kie API key");

  const details = await getKieTaskDetails(kieKey, generation.kie_task_id);
  const patch: Partial<Generation> & Record<string, unknown> = {
    status: details.state,
    credits_consumed: details.creditsConsumed,
  };

  if (details.state === "fail") {
    // Solo un código estable en BD; el texto crudo del proveedor va al log (saneado).
    patch.error = "provider_failed";
    writeLog("warn", {
      event: "kie_generation_failed",
      generationId: generation.id,
      detail: scrubText(details.failMsg ?? ""),
    });
    patch.finished_at = new Date().toISOString();
  }

  if (details.state === "success") {
    try {
      const storage_paths = await copyResultsToStorage({
        userId: generation.user_id,
        generationId: generation.id,
        resultUrls: details.resultUrls,
      });
      patch.outputs = {
        storage_paths,
        result_urls: details.resultUrls,
      };
    } catch (e) {
      if (!(e instanceof UnsupportedMediaTypeError)) throw e;
      // Tipo no soportado: fallo terminal para que el poll no re-descargue sin fin.
      patch.status = "fail";
      patch.error = "unsupported_media_type";
      writeLog("warn", { event: "generation_unsupported_media", generationId: generation.id });
    }
    patch.finished_at = new Date().toISOString();
  }

  const { data: updated, error: upErr } = await supabase
    .from("generations")
    .update(patch)
    .eq("id", generationId)
    .select("*")
    .single();
  if (upErr || !updated) throw new Error(upErr?.message ?? "update failed");
  return updated as Generation;
}
