export type ApiErrorInfo = {
  message: string;
  code?: string;
  requestId?: string;
  fields?: Record<string, string>;
};

/**
 * Lee el cuerpo de error `{error, code, requestId, fields?}` de una respuesta no OK.
 * Si hay `fields` (400 validation_failed) el mensaje los incluye.
 */
export async function readApiError(res: Response, fallback: string): Promise<ApiErrorInfo> {
  const j = (await res.json().catch(() => ({}))) as {
    error?: unknown;
    code?: unknown;
    requestId?: unknown;
    fields?: unknown;
  };
  const fields =
    j.fields && typeof j.fields === "object"
      ? Object.fromEntries(
          Object.entries(j.fields as Record<string, unknown>).filter(
            ([, v]) => typeof v === "string",
          ),
        ) as Record<string, string>
      : undefined;
  const base = typeof j.error === "string" && j.error ? j.error : fallback;
  const detail =
    res.status === 400 && fields && Object.keys(fields).length > 0
      ? Object.values(fields).join(" · ")
      : null;
  return {
    message: detail ? `${base}: ${detail}` : base,
    code: typeof j.code === "string" ? j.code : undefined,
    requestId: typeof j.requestId === "string" ? j.requestId : undefined,
    fields,
  };
}
