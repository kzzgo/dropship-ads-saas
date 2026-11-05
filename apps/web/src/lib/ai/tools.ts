import type { ClaudeTool } from "./claude";
import { KIE_STATIC_MODEL, KIE_VIDEO_MODEL } from "./models";

export const kieCreateImageTool: ClaudeTool = {
  name: "kie_create_image",
  description:
    "Create a static ad image via kie.ai (async). Returns a taskId to poll.",
  input_schema: {
    type: "object",
    properties: {
      prompt: { type: "string", description: "Image generation prompt" },
      aspect_ratio: {
        type: "string",
        enum: ["1:1", "4:3", "3:4", "16:9", "9:16", "3:2", "2:3"],
      },
      resolution: { type: "string", enum: ["1K", "2K"] },
      model: {
        type: "string",
        description: `Optional override; default ${KIE_STATIC_MODEL}`,
      },
    },
    required: ["prompt", "aspect_ratio", "resolution"],
  },
};

export const kieCreateVideoTool: ClaudeTool = {
  name: "kie_create_video",
  description:
    "Create a short ad video via kie.ai (async, stretch goal). Returns a taskId.",
  input_schema: {
    type: "object",
    properties: {
      prompt: { type: "string" },
      duration: { type: "string", enum: ["5", "10"] },
      aspect_ratio: { type: "string", enum: ["16:9", "9:16", "1:1"] },
      negative_prompt: { type: "string" },
      model: {
        type: "string",
        description: `Optional override; default ${KIE_VIDEO_MODEL}`,
      },
    },
    required: ["prompt", "duration"],
  },
};

export function toolsForKind(kind: "static" | "video"): ClaudeTool[] {
  return kind === "video" ? [kieCreateVideoTool] : [kieCreateImageTool];
}
