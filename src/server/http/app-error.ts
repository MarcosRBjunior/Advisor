import "server-only";

import type { ApiErrorCode } from "@/lib/api-contract";

const HTTP_STATUS: Record<ApiErrorCode, number> = {
  INVALID_PARAMS: 400,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
  UPSTREAM_ERROR: 502,
  QUOTA_EXCEEDED: 503,
  UPSTREAM_TIMEOUT: 504,
};

interface AppErrorOptions {
  /** Diagnostic text for the logs. Never sent to the client. */
  detail?: string;
}

export class AppError extends Error {
  readonly status: number;
  readonly detail: string | undefined;

  /** `message` is public: it is part of the API response. */
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    options: AppErrorOptions = {},
  ) {
    super(message);
    this.name = "AppError";
    this.status = HTTP_STATUS[code];
    this.detail = options.detail;
  }
}
