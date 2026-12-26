export type ApiErrorCode =
  | "INVALID_PARAMS"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "UPSTREAM_ERROR"
  | "QUOTA_EXCEEDED"
  | "UPSTREAM_TIMEOUT";

export interface ApiSuccessBody<Data> {
  data: Data;
}

export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string; requestId: string };
}
