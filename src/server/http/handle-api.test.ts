import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppError } from "./app-error";
import { handleApi } from "./handle-api";

const request = new Request("http://localhost/api/example?lat=-19.93");

describe("handleApi", () => {
  const info = vi.spyOn(console, "info").mockImplementation(() => {});
  const error = vi.spyOn(console, "error").mockImplementation(() => {});

  beforeEach(() => vi.clearAllMocks());

  it("wraps the data and logs the request without its parameters", async () => {
    const GET = handleApi("/api/example", async ({ annotate }) => {
      annotate({ provider: "fixture" });
      return [1];
    });

    const response = await GET(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ data: [1] });
    const entry = String(info.mock.calls[0]?.[0]);
    expect(JSON.parse(entry)).toMatchObject({
      route: "/api/example",
      status: 200,
      provider: "fixture",
      requestId: response.headers.get("X-Request-Id"),
    });
    expect(entry).not.toContain("19.93");
  });

  it("keeps the diagnostic detail out of the response", async () => {
    const GET = handleApi("/api/example", async () => {
      throw new AppError("UPSTREAM_ERROR", "The provider failed.", {
        detail: "HTTP 403",
      });
    });

    const response = await GET(request);

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: {
        code: "UPSTREAM_ERROR",
        message: "The provider failed.",
        requestId: response.headers.get("X-Request-Id"),
      },
    });
    expect(String(error.mock.calls[0]?.[0])).toContain("HTTP 403");
  });

  it("hides unexpected errors from the client", async () => {
    const GET = handleApi("/api/example", async () => {
      throw new Error("internal secret");
    });

    const response = await GET(request);

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("internal secret");
    expect(String(error.mock.calls[0]?.[0])).toContain("internal secret");
  });
});
