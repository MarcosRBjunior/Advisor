import { act, renderHook, waitFor } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { network } from "../../../../tests/network";
import { samplePlace } from "../../../../tests/sample-place";
import type { PlacesQuery } from "../types";
import { usePlaces } from "./usePlaces";

const bounds = { south: -20, west: -44, north: -19, east: -43 };
const restaurants: PlacesQuery = { category: "restaurants", bounds };
const hotels: PlacesQuery = { category: "hotels", bounds };

function countRequests(resolver: Parameters<typeof http.get>[1]) {
  const counter = { count: 0 };
  network.use(
    http.get("*/api/places", (info) => {
      counter.count += 1;
      return resolver(info);
    }),
  );
  return counter;
}

describe("usePlaces", () => {
  it("stays idle without an area", () => {
    const { result } = renderHook(() => usePlaces(null));

    expect(result.current.status).toBe("idle");
  });

  it("loads the places of the area", async () => {
    network.use(
      http.get("*/api/places", () =>
        HttpResponse.json({ data: [samplePlace()] }),
      ),
    );
    const { result } = renderHook(() => usePlaces(restaurants));

    expect(result.current.status).toBe("loading");
    await waitFor(() =>
      expect(result.current).toMatchObject({
        status: "success",
        places: [samplePlace()],
      }),
    );
  });

  it("reports an area without places", async () => {
    countRequests(() => HttpResponse.json({ data: [] }));
    const { result } = renderHook(() => usePlaces(restaurants));

    await waitFor(() => expect(result.current.status).toBe("empty"));
  });

  it("ignores a slow response from a previous query", async () => {
    let slowRequestAborted = false;
    network.use(
      http.get("*/api/places", async ({ request }) => {
        const category = new URL(request.url).searchParams.get("category");
        if (category === "restaurants") {
          request.signal.addEventListener("abort", () => {
            slowRequestAborted = true;
          });
          await delay(80);
          return HttpResponse.json({ data: [samplePlace({ id: "old" })] });
        }
        return HttpResponse.json({ data: [samplePlace({ id: "new" })] });
      }),
    );
    const { result, rerender } = renderHook((query) => usePlaces(query), {
      initialProps: restaurants,
    });

    await act(() => delay(20));
    rerender(hotels);
    await waitFor(() => expect(result.current.status).toBe("success"));
    await act(() => delay(120));

    expect(result.current).toMatchObject({ places: [{ id: "new" }] });
    expect(slowRequestAborted).toBe(true);
  });

  it("does not repeat the request for an equal query", async () => {
    const requests = countRequests(() =>
      HttpResponse.json({ data: [samplePlace()] }),
    );
    const { result, rerender } = renderHook((query) => usePlaces(query), {
      initialProps: restaurants,
    });
    await waitFor(() => expect(result.current.status).toBe("success"));

    rerender({ category: "restaurants", bounds: { ...bounds } });
    await act(() => delay(20));

    expect(requests.count).toBe(1);
  });

  it("exposes the failure and recovers on retry", async () => {
    const requests = countRequests(() =>
      requests.count === 1
        ? HttpResponse.json(
            { error: { code: "QUOTA_EXCEEDED", message: "", requestId: "1" } },
            { status: 503 },
          )
        : HttpResponse.json({ data: [samplePlace()] }),
    );
    const { result } = renderHook(() => usePlaces(restaurants));
    await waitFor(() =>
      expect(result.current).toMatchObject({
        status: "error",
        code: "QUOTA_EXCEEDED",
      }),
    );

    act(() => result.current.retry());

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("success"));
  });

  it.each([
    ["a network failure", () => HttpResponse.error(), "NETWORK_ERROR"],
    [
      "a platform rate limit",
      () => new HttpResponse("Too many", { status: 429 }),
      "RATE_LIMITED",
    ],
    [
      "an unreadable error",
      () => new HttpResponse("<html>", { status: 502 }),
      "INTERNAL_ERROR",
    ],
  ])("classifies %s", async (_name, resolver, code) => {
    countRequests(resolver);
    const { result } = renderHook(() => usePlaces(restaurants));

    await waitFor(() =>
      expect(result.current).toMatchObject({ status: "error", code }),
    );
  });
});
