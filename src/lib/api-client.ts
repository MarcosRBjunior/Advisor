import type {
  ApiErrorBody,
  ApiErrorCode,
  ApiSuccessBody,
} from "./api-contract";

export type ApiFailureCode = ApiErrorCode | "NETWORK_ERROR";

export class ApiRequestError extends Error {
  constructor(readonly code: ApiFailureCode) {
    super(`API request failed: ${code}`);
    this.name = "ApiRequestError";
  }
}

async function readErrorCode(response: Response): Promise<ApiFailureCode> {
  // The hosting platform may answer before our handler, without our error body.
  if (response.status === 429) return "RATE_LIMITED";

  try {
    const body = (await response.json()) as Partial<ApiErrorBody>;
    return body.error?.code ?? "INTERNAL_ERROR";
  } catch {
    return "INTERNAL_ERROR";
  }
}

/** Calls this application's own API, whose success payload is trusted. */
export async function getApiData<Data>(
  url: string,
  signal: AbortSignal,
): Promise<Data> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch {
    throw new ApiRequestError("NETWORK_ERROR");
  }

  if (!response.ok) throw new ApiRequestError(await readErrorCode(response));

  const body = (await response.json()) as ApiSuccessBody<Data>;
  return body.data;
}
