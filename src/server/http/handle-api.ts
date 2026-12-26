import "server-only";

import type { ApiErrorBody, ApiSuccessBody } from "@/lib/api-contract";

import { AppError } from "./app-error";
import { log } from "./logger";

interface ApiContext {
  request: Request;
  /** Adds a field to the log entry of this request. */
  annotate: (fields: Record<string, string | number>) => void;
}

/** Gives every API route the same response shape, headers and logging. */
export function handleApi<Data>(
  route: string,
  handler: (context: ApiContext) => Promise<Data>,
) {
  return async function GET(request: Request): Promise<Response> {
    const startedAt = performance.now();
    const requestId = crypto.randomUUID();
    const headers = { "Cache-Control": "no-store", "X-Request-Id": requestId };
    const fields: Record<string, unknown> = { requestId, route };

    const finish = (level: "info" | "warn" | "error", status: number) =>
      log(level, "api_request", {
        ...fields,
        status,
        durationMs: Math.round(performance.now() - startedAt),
      });

    try {
      const data = await handler({
        request,
        annotate: (extra) => Object.assign(fields, extra),
      });
      finish("info", 200);
      const body: ApiSuccessBody<Data> = { data };
      return Response.json(body, { headers });
    } catch (error) {
      const appError =
        error instanceof AppError
          ? error
          : new AppError("INTERNAL_ERROR", "Unexpected error.", {
              detail: error instanceof Error ? error.stack : String(error),
            });
      fields.code = appError.code;
      fields.detail = appError.detail;
      finish(appError.status >= 500 ? "error" : "warn", appError.status);

      const body: ApiErrorBody = {
        error: { code: appError.code, message: appError.message, requestId },
      };
      return Response.json(body, { status: appError.status, headers });
    }
  };
}
