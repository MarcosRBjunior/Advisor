import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { network } from "../../../tests/network";
import { createOpenWeatherProvider } from "./openweather-provider";

const endpoint = "https://api.openweathermap.org/data/2.5/weather";
const provider = createOpenWeatherProvider("test-key");
const city = { lat: -19.9245, lng: -43.9352 };

const body = {
  weather: [{ id: 800, main: "Clear", description: "céu limpo", icon: "01d" }],
  main: { temp: 24.3, humidity: 60 },
  dt: 1_766_674_800,
  name: "Belo Horizonte",
};

describe("OpenWeather provider", () => {
  it("requests metric Portuguese data for rounded coordinates", async () => {
    let params: Record<string, string> = {};
    network.use(
      http.get(endpoint, ({ request }) => {
        params = Object.fromEntries(new URL(request.url).searchParams);
        return HttpResponse.json(body);
      }),
    );

    await expect(provider.getCurrent(city)).resolves.toMatchObject({
      temperatureC: 24.3,
      description: "céu limpo",
      iconCode: "01d",
      observedAt: "2025-12-25T15:00:00.000Z",
      attribution: { url: "https://openweathermap.org" },
    });
    expect(params).toEqual({
      lat: "-19.92",
      lon: "-43.94",
      units: "metric",
      lang: "pt_br",
      appid: "test-key",
    });
  });

  it.each([
    ["an unexpected body", { cod: 200 }],
    ["no conditions", { ...body, weather: [] }],
  ])("rejects %s", async (_name, response) => {
    network.use(http.get(endpoint, () => HttpResponse.json(response)));

    await expect(provider.getCurrent(city)).rejects.toMatchObject({
      code: "UPSTREAM_ERROR",
    });
  });
});
