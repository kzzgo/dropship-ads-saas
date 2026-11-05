import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parsePresetMarkdown } from "@/lib/ai/parse-preset";

export const runtime = "nodejs";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return { supabase, user: null as null };
  return { supabase, user };
}

/** GET — list own presets */
export async function GET() {
  const { supabase, user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { data, error } = await supabase
    .from("presets")
    .select("id, name, frontmatter, source_filename, created_at, updated_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ presets: data });
}

/**
 * POST — import a single .md (multipart field "file" or JSON { filename, content }).
 * Canonical format: YAML frontmatter (type, style, name, params) + body.
 */
export async function POST(req: Request) {
  const { supabase, user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const contentType = req.headers.get("content-type") ?? "";
  let filename = "preset.md";
  let raw = "";

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "expected multipart field 'file' (.md)" },
        { status: 400 },
      );
    }
    filename = file.name || filename;
    if (!filename.toLowerCase().endsWith(".md")) {
      return NextResponse.json(
        { error: "only .md presets are supported in fase 1" },
        { status: 400 },
      );
    }
    raw = await file.text();
  } else {
    const body = (await req.json()) as { filename?: string; content?: string };
    if (!body.content || typeof body.content !== "string") {
      return NextResponse.json(
        { error: "expected { filename?, content }" },
        { status: 400 },
      );
    }
    filename = body.filename?.endsWith(".md")
      ? body.filename
      : body.filename
        ? `${body.filename}.md`
        : filename;
    raw = body.content;
  }

  const fallbackName = filename.replace(/\.md$/i, "");
  const parsed = parsePresetMarkdown(raw, fallbackName);

  const { data: preset, error } = await supabase
    .from("presets")
    .insert({
      user_id: user.id,
      name: parsed.frontmatter.name,
      frontmatter: parsed.frontmatter,
      content: parsed.content,
      source_filename: filename,
    })
    .select("*")
    .single();

  if (error || !preset) {
    return NextResponse.json(
      { error: error?.message ?? "insert failed" },
      { status: 500 },
    );
  }

  await supabase.from("preset_files").insert({
    preset_id: preset.id,
    path: filename,
    content_md: raw,
  });

  return NextResponse.json({ preset }, { status: 201 });
}
