/** Aligns with CTO: presets, preset_files, generations */

export type PresetFrontmatter = {
  type: "static" | "video" | string;
  style?: string;
  name: string;
  params?: Record<string, unknown>;
};

export type Preset = {
  id: string;
  user_id: string;
  name: string;
  frontmatter: PresetFrontmatter;
  content: string;
  created_at: string;
};

export type PresetFile = {
  id: string;
  preset_id: string;
  path: string;
  content_md: string;
};

/** kie.ai recordInfo states — also our generations.status */
export type GenerationStatus =
  | "waiting"
  | "queuing"
  | "generating"
  | "success"
  | "fail";

export type Generation = {
  id: string;
  user_id: string;
  preset_id: string;
  kind: "static" | "video";
  provider: string; // e.g. "kie"
  model: string; // e.g. "flux-2/flex-text-to-image"
  status: GenerationStatus;
  kie_task_id: string | null;
  credits_consumed: number | null;
  input: Record<string, unknown>;
  claude_plan: Record<string, unknown> | null;
  outputs: { storage_paths?: string[]; result_urls?: string[] } | null;
  error: string | null;
  created_at: string;
  finished_at: string | null;
};

export type CreateRunBody = {
  presetId: string;
  kind: "static" | "video";
  source_ad_id?: string;
  input: {
    format?: string;
    product_name?: string;
    product_url?: string;
    brief?: string;
    aspect_ratio?: string;
    resolution?: string;
    duration?: "5" | "10";
    [key: string]: unknown;
  };
};
