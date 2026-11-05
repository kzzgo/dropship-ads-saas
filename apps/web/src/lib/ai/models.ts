/**
 * Default model ids — config/env only, never hard-coded in DB schema.
 * generations.model / generations.provider store the chosen values as text.
 */
export const CLAUDE_MODEL =
  process.env.CLAUDE_MODEL?.trim() || "claude-sonnet-5-5";

export const CLAUDE_API_URL =
  process.env.CLAUDE_API_URL?.trim() || "https://api.anthropic.com/v1/messages";

export const KIE_API_BASE =
  process.env.KIE_API_BASE?.trim() || "https://api.kie.ai";

/** Static MVP (verified docs.kie.ai) */
export const KIE_STATIC_MODEL =
  process.env.KIE_STATIC_MODEL?.trim() || "flux-2/flex-text-to-image";

/** Video stretch goal */
export const KIE_VIDEO_MODEL =
  process.env.KIE_VIDEO_MODEL?.trim() || "kling/v2-5-turbo-text-to-video-pro";

export type GenerationKind = "static" | "video";

export function kieModelFor(kind: GenerationKind): string {
  return kind === "video" ? KIE_VIDEO_MODEL : KIE_STATIC_MODEL;
}

export const PROVIDERS = {
  claude: "claude",
  kie: "kie",
} as const;

export type Provider = (typeof PROVIDERS)[keyof typeof PROVIDERS];
