import { ProviderError } from "./error-codes";
import { CLAUDE_API_URL, CLAUDE_MODEL } from "./models";

export type ClaudeMessage = {
  role: "user" | "assistant";
  content: string | ClaudeContentBlock[];
};

export type ClaudeContentBlock =
  | { type: "text"; text: string }
  | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> }
  | { type: "tool_result"; tool_use_id: string; content: string; is_error?: boolean };

export type ClaudeTool = {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
};

export type ClaudeResponse = {
  id: string;
  stop_reason: string | null;
  content: ClaudeContentBlock[];
};

/**
 * Messages API + tools. Sonnet 5.5 rejects temperature/top_p/top_k — do not send them.
 * Docs: https://docs.anthropic.com/en/api/messages
 */
export async function createClaudeMessage(opts: {
  apiKey: string;
  system: string;
  messages: ClaudeMessage[];
  tools: ClaudeTool[];
  model?: string;
  maxTokens?: number;
}): Promise<ClaudeResponse> {
  const res = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": opts.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: opts.model ?? CLAUDE_MODEL,
      max_tokens: opts.maxTokens ?? 4096,
      system: opts.system,
      messages: opts.messages,
      tools: opts.tools,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new ProviderError("claude", res.status, `Claude API ${res.status}: ${text.slice(0, 500)}`);
  }

  const data = (await res.json()) as {
    id: string;
    stop_reason: string | null;
    content: ClaudeContentBlock[];
  };

  return {
    id: data.id,
    stop_reason: data.stop_reason,
    content: data.content ?? [],
  };
}

export function extractToolUses(
  content: ClaudeContentBlock[],
): Extract<ClaudeContentBlock, { type: "tool_use" }>[] {
  return content.filter(
    (b): b is Extract<ClaudeContentBlock, { type: "tool_use" }> =>
      b.type === "tool_use",
  );
}
