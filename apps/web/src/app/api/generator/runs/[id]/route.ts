import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { syncGenerationFromKie } from "@/lib/ai/run-generation";
import { signStoragePaths } from "@/lib/ai/storage";
import type { Generation } from "@/lib/ai/types";
import { apiError } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";


type Ctx = { params: Promise<{ id: string }> };

/** GET /api/generator/runs/[id] — poll: refresh from kie if not terminal. */
export async function GET(req: Request, ctx: Ctx) {
  const log = createRequestLogger(req, "api/generator/runs/[id]:GET");
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return apiError("unauthorized", log);
  }
  log.setUser(user.id);

  const { data: row, error } = await supabase
    .from("generations")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (error || !row) {
    return apiError("not_found", log);
  }

  if (row.status === "success" || row.status === "fail") {
    return NextResponse.json({
      generation: row,
      signed_urls: await signedUrlsFor(row as Generation, user.id),
    });
  }

  try {
    const generation = await syncGenerationFromKie(id);
    return NextResponse.json({
      generation,
      signed_urls: await signedUrlsFor(generation, user.id),
    });
  } catch (err) {
    log.error("sync_failed", err, { generationId: id });
    return NextResponse.json(
      { generation: row, sync_error: "sync_failed", requestId: log.requestId },
      { status: 200 },
    );
  }
}

async function signedUrlsFor(g: Generation, userId: string): Promise<string[]> {
  return g.status === "success"
    ? signStoragePaths(g.outputs?.storage_paths ?? [], userId)
    : [];
}
