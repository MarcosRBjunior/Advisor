import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { network } from "../../../tests/network";
import { fetchUpstream } from "./fetch-upstream";

const url = new URL("https://provider.example.com/list?lat=-19.93");

function respondWith(resolver: () => Response | Promise<Response>) {
  network.use(http.get("https://provider.example.com/list", resolver));
}

describe("fetchUpstream", () => {
  it("returns the parsed body", async () => {
    respondWith(() => HttpResponse.json({ ok: true }));

    await expect(fetchUpstream(url)).resolves.toEqual({ ok: true });
  });

  it.each([
    [429, "QUOTA_EXCEEDED"],
    [401, "UPSTREAM_ERROR"],
    [500, "UPSTREAM_ERROR"],
  ])("maps HTTP %d to %s", async (status, code) => {
    respondWith(() => new HttpResponse(null, { status }));

    await expect(fetchUpstream(url)).rejects.toMatchObject({ code });
  });

  it("reports invalid JSON as a provider failure", async () => {
    respondWith(() => new HttpResponse("<html>"));

    await expect(fetchUpstream(url)).rejects.toMatchObject({
      code: "UPSTREAM_ERROR",
    });
  });

  it("reports a network failure without exposing the URL", async () => {
    respondWith(() => HttpResponse.error());

    const error: unknown = await fetchUpstream(url).catch((e: unknown) => e);

    expect(error).toMatchObject({ code: "UPSTREAM_ERROR" });
    expect(JSON.stringify(error)).not.toContain("19.93");
  });

  it("gives up after the timeout", async () => {
    respondWith(async () => {
      await delay(200);
      return HttpResponse.json({});
    });

    await expect(fetchUpstream(url, { timeoutMs: 20 })).rejects.toMatchObject({
      code: "UPSTREAM_TIMEOUT",
    });
  });
});
