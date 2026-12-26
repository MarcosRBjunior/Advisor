import { beforeAll, describe, expect, it, vi } from "vitest";

import type { Place } from "@/features/places/types";

import { GET } from "./route";

const beloHorizonte = {
  category: "restaurants",
  south: "-20",
  west: "-44.1",
  north: "-19.8",
  east: "-43.8",
};

function search(overrides: Record<string, string> = {}) {
  const params = new URLSearchParams({ ...beloHorizonte, ...overrides });
  return GET(new Request(`http://localhost/api/places?${params}`));
}

describe("GET /api/places", () => {
  beforeAll(() => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it.each(["restaurants", "attractions", "hotels"])(
    "returns only %s inside the area",
    async (category) => {
      const response = await search({ category });
      const { data } = (await response.json()) as { data: Place[] };

      expect(response.status).toBe(200);
      expect(data.length).toBeGreaterThan(0);
      expect(data.every((place) => place.category === category)).toBe(true);
    },
  );

  it("returns an empty list for an area without places", async () => {
    const response = await search({ south: "10", north: "10.0001" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [] });
  });

  it("accepts an area across the date line", async () => {
    const response = await search({ west: "179", east: "-179" });

    expect(response.status).toBe(200);
  });

  it.each([
    ["an unknown category", { category: "museums" }],
    ["a blank coordinate", { south: "" }],
    ["text as a coordinate", { south: "abc" }],
    ["a latitude out of range", { south: "-91" }],
    ["a longitude out of range", { east: "181" }],
    ["inverted latitudes", { south: "-19", north: "-20" }],
    ["a zero-width area", { west: "-44", east: "-44" }],
    ["an oversized area", { west: "-60", east: "-40" }],
  ])("rejects %s", async (_name, overrides) => {
    const response = await search(overrides);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "INVALID_PARAMS" },
    });
  });

  it("rejects missing parameters", async () => {
    const response = await GET(new Request("http://localhost/api/places"));

    expect(response.status).toBe(400);
  });
});
