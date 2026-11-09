import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parsePresetMarkdown } from "@/lib/ai/parse-preset";
import { apiError, zodFields } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";
import { presetJsonSchema, presetUploadNameSchema } from "@/lib/server/schemas";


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
export async function GET(req: Request) {
  const log = createRequestLogger(req, "api/generator/presets:GET");
  const { supabase, user } = await requireUser();
  if (!user) return apiError("unauthorized", log);
  log.setUser(user.id);
  const { data, error } = await supabase
    .from("presets")
    .select("id, name, frontmatter, source_filename, created_at, updated_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) {
    return apiError("internal_error", log, { cause: error.message });
  }
  return NextResponse.json({ presets: data });
}

/**
 * POST — import a single .md (multipart field "file" or JSON { filename, content }).
 * Canonical format: YAML frontmatter (type, style, name, params) + body.
 */
export async function POST(req: Request) {
  const log = createRequestLogger(req, "api/generator/presets:POST");
  const { supabase, user } = await requireUser();
  if (!user) return apiError("unauthorized", log);
  log.setUser(user.id);

  const contentType = req.headers.get("content-type") ?? "";
  let filename = "preset.md";
  let raw = "";

  if (contentType.includes("multipart/form-data")) {
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return apiError("validation_failed", log, {
        fields: { file: "multipart inválido" },
      });
    }
    const file = form.get("file");
    if (!(file instanceof File)) {
      return apiError("validation_failed", log, {
        fields: { file: "expected multipart field 'file' (.md)" },
      });
    }
    const name = presetUploadNameSchema.safeParse(file.name || filename);
    if (!name.success) {
      return apiError("validation_failed", log, { fields: zodFields(name.error) });
    }
    filename = name.data;
    raw = await file.text();
  } else {
    let json: unknown;
    try {
      json = await req.json();
    } catch {
      return apiError("invalid_json", log);
    }
    const parsedBody = presetJsonSchema.safeParse(json);
    if (!parsedBody.success) {
      return apiError("validation_failed", log, {
        fields: zodFields(parsedBody.error),
      });
    }
    const body = parsedBody.data;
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
    return apiError("internal_error", log, { cause: error?.message ?? "insert failed" });
  }

  await supabase.from("preset_files").insert({
    preset_id: preset.id,
    path: filename,
    content_md: raw,
  });

  return NextResponse.json({ preset }, { status: 201 });
}
