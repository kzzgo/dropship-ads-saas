import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { syncGenerationFromKie } from "@/lib/ai/run-generation";
import { signStoragePaths } from "@/lib/ai/storage";
import type { Generation } from "@/lib/ai/types";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/generator/runs/[id] — poll: refresh from kie if not terminal. */
export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { data: row, error } = await supabase
    .from("generations")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (error || !row) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  if (row.status === "success" || row.status === "fail") {
    return NextResponse.json({
      generation: row,
      signed_urls: await signedUrlsFor(row as Generation),
    });
  }

  try {
    const generation = await syncGenerationFromKie(id);
    return NextResponse.json({
      generation,
      signed_urls: await signedUrlsFor(generation),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "sync failed";
    return NextResponse.json(
      { generation: row, sync_error: message },
      { status: 200 },
    );
  }
}

async function signedUrlsFor(g: Generation): Promise<string[]> {
  return g.status === "success"
    ? signStoragePaths(g.outputs?.storage_paths ?? [])
    : [];
}
