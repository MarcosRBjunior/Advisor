import { beforeAll, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

const get = (query: string) =>
  GET(new Request(`http://localhost/api/weather?${query}`));

describe("GET /api/weather", () => {
  beforeAll(() => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("returns sample weather without a key", async () => {
    const response = await get("lat=-20&lng=-43.9");

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      data: { temperatureC: 22, attribution: null },
    });
  });

  it.each(["", "lat=-20", "lat=&lng=1", "lat=91&lng=1", "lat=1&lng=181"])(
    "rejects %j",
    async (query) => {
      expect((await get(query)).status).toBe(400);
    },
  );
});
