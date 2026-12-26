import { expect, test } from "@playwright/test";

test("serves sample places from the running application", async ({
  request,
}) => {
  const response = await request.get("/api/places", {
    params: {
      category: "hotels",
      south: -20,
      west: -44.1,
      north: -19.8,
      east: -43.8,
    },
  });

  expect(response.ok()).toBe(true);
  const { data } = await response.json();
  expect(data[0]).toMatchObject({ category: "hotels" });
});

test("serves sample weather from the running application", async ({
  request,
}) => {
  const response = await request.get("/api/weather", {
    params: { lat: -20, lng: -43.9 },
  });

  expect(response.ok()).toBe(true);
  const { data } = await response.json();
  expect(data).toMatchObject({ temperatureC: 22, attribution: null });
});
