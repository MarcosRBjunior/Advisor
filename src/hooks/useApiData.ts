import { useCallback, useEffect, useState } from "react";

import {
  type ApiFailureCode,
  ApiRequestError,
  getApiData,
} from "@/lib/api-client";

export type ApiDataState<Data> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: Data }
  | { status: "error"; code: ApiFailureCode };

interface SettledRequest<Data> {
  url: string;
  attempt: number;
  state: ApiDataState<Data>;
}

/** Loads a URL of our API, cancelling outdated requests. `null` loads nothing. */
export function useApiData<Data>(url: string | null): {
  state: ApiDataState<Data>;
  retry: () => void;
} {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<SettledRequest<Data> | null>(null);

  useEffect(() => {
    if (!url) return;

    const controller = new AbortController();

    const settle = (state: ApiDataState<Data>) => {
      if (!controller.signal.aborted) setSettled({ url, attempt, state });
    };

    getApiData<Data>(url, controller.signal).then(
      (data) => settle({ status: "success", data }),
      (error: unknown) =>
        settle({
          status: "error",
          code:
            error instanceof ApiRequestError ? error.code : "INTERNAL_ERROR",
        }),
    );

    return () => controller.abort();
  }, [url, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  if (!url) return { state: { status: "idle" }, retry };

  const isCurrent = settled?.url === url && settled.attempt === attempt;
  return { state: isCurrent ? settled.state : { status: "loading" }, retry };
}
