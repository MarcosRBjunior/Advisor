import "server-only";

import { AppError } from "./app-error";

export const UPSTREAM_TIMEOUT_MS = 8_000;

interface FetchUpstreamOptions {
  headers?: Record<string, string>;
  timeoutMs?: number;
}

/**
 * Reads JSON from an external provider. Never retries, because calls consume
 * quota, and never reports the URL, because it carries coordinates or keys.
 */
export async function fetchUpstream(
  url: URL,
  { headers, timeoutMs = UPSTREAM_TIMEOUT_MS }: FetchUpstreamOptions = {},
): Promise<unknown> {
  try {
    const response = await fetch(url, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (response.status === 429) {
      throw new AppError("QUOTA_EXCEEDED", "The provider quota was reached.");
    }
    if (!response.ok) {
      throw upstreamError(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new AppError("UPSTREAM_TIMEOUT", "The provider took too long.");
    }
    throw upstreamError(error instanceof Error ? error.name : "unknown");
  }
}

function upstreamError(detail: string): AppError {
  return new AppError("UPSTREAM_ERROR", "The provider failed.", { detail });
}
