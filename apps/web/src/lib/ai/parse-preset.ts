import type { PresetFrontmatter } from "./types";

export type ParsedPresetMd = {
  frontmatter: PresetFrontmatter;
  content: string;
};

/**
 * Canonical preset: single .md with YAML frontmatter.
 * Required keys: name (fallback to filename), type preferred.
 * manifest.json is optional and ignored by the importer if absent.
 */
export function parsePresetMarkdown(
  raw: string,
  fallbackName: string,
): ParsedPresetMd {
  const trimmed = raw.replace(/^\uFEFF/, "");
  const match = trimmed.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return {
      frontmatter: {
        type: "static",
        name: fallbackName,
        params: {},
      },
      content: trimmed.trim(),
    };
  }

  const yaml = match[1] ?? "";
  const body = (match[2] ?? "").trim();
  const fm = parseSimpleYaml(yaml);

  const name =
    typeof fm.name === "string" && fm.name.trim()
      ? fm.name.trim()
      : fallbackName;
  const type =
    typeof fm.type === "string" && fm.type.trim() ? fm.type.trim() : "static";
  const style =
    typeof fm.style === "string" && fm.style.trim()
      ? fm.style.trim()
      : undefined;
  const params =
    fm.params && typeof fm.params === "object" && !Array.isArray(fm.params)
      ? (fm.params as Record<string, unknown>)
      : {};

  return {
    frontmatter: { type, style, name, params, ...omitKnown(fm) },
    content: body,
  };
}

function omitKnown(fm: Record<string, unknown>): Record<string, unknown> {
  const { type: _t, style: _s, name: _n, params: _p, ...rest } = fm;
  return rest;
}

/** Minimal YAML subset: key: value, nested params: block with indented keys. */
function parseSimpleYaml(src: string): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const lines = src.split(/\r?\n/);
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (!line.trim() || line.trimStart().startsWith("#")) {
      i += 1;
      continue;
    }
    const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!m) {
      i += 1;
      continue;
    }
    const key = m[1]!;
    const rest = m[2]!;
    if (rest === "" || rest === "|" || rest === ">") {
      // nested block until dedent
      const nested: Record<string, unknown> = {};
      i += 1;
      while (i < lines.length) {
        const nl = lines[i] ?? "";
        if (!nl.trim()) {
          i += 1;
          continue;
        }
        if (!/^\s/.test(nl)) break;
        const nm = nl.match(/^\s+([A-Za-z0-9_]+):\s*(.*)$/);
        if (nm) nested[nm[1]!] = unquote(nm[2]!);
        i += 1;
      }
      out[key] = nested;
      continue;
    }
    out[key] = unquote(rest);
    i += 1;
  }
  return out;
}

function unquote(v: string): string | number | boolean {
  const s = v.trim();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1);
  }
  if (s === "true") return true;
  if (s === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s;
}
