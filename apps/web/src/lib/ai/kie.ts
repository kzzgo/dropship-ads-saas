import { ProviderError } from "./error-codes";
import { KIE_API_BASE } from "./models";
import type { GenerationStatus } from "./types";

export type KieCreateTaskInput = {
  model: string;
  input: Record<string, unknown>;
  callBackUrl?: string;
};

export type KieCreateTaskResult = {
  taskId: string;
};

export type KieTaskDetails = {
  taskId: string;
  model: string;
  state: GenerationStatus;
  resultUrls: string[];
  creditsConsumed: number | null;
  failMsg: string | null;
  raw: unknown;
};

type KieEnvelope<T> = {
  code: number;
  msg?: string;
  data?: T;
};

async function kieFetch<T>(
  apiKey: string,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${KIE_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const body = (await res.json()) as KieEnvelope<T>;
  // Docs: HTTP 200 can still carry error code in body
  if (body.code !== 200) {
    throw new ProviderError(
      "kie",
      Number(body.code),
      `kie.ai error code=${body.code} msg=${body.msg ?? "unknown"}`,
    );
  }
  if (body.data === undefined) {
    throw new Error("kie.ai response missing data");
  }
  return body.data;
}

export async function createKieTask(
  apiKey: string,
  payload: KieCreateTaskInput,
): Promise<KieCreateTaskResult> {
  const data = await kieFetch<{ taskId: string }>(
    apiKey,
    "/api/v1/jobs/createTask",
    {
      method: "POST",
      body: JSON.stringify({
        model: payload.model,
        input: payload.input,
        ...(payload.callBackUrl
          ? { callBackUrl: payload.callBackUrl }
          : {}),
      }),
    },
  );
  return { taskId: data.taskId };
}

export async function getKieTaskDetails(
  apiKey: string,
  taskId: string,
): Promise<KieTaskDetails> {
  const data = await kieFetch<{
    taskId: string;
    model: string;
    state: GenerationStatus;
    resultJson?: string | null;
    creditsConsumed?: number | null;
    failMsg?: string | null;
  }>(apiKey, `/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`);

  let resultUrls: string[] = [];
  if (data.resultJson) {
    try {
      const parsed = JSON.parse(data.resultJson) as { resultUrls?: string[] };
      resultUrls = parsed.resultUrls ?? [];
    } catch {
      resultUrls = [];
    }
  }

  return {
    taskId: data.taskId,
    model: data.model,
    state: data.state,
    resultUrls,
    creditsConsumed:
      typeof data.creditsConsumed === "number" ? data.creditsConsumed : null,
    failMsg: data.failMsg ?? null,
    raw: data,
  };
}
