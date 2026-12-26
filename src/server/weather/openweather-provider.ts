import "server-only";

import { z } from "zod";

import { AppError } from "../http/app-error";
import { fetchUpstream } from "../http/fetch-upstream";
import type { WeatherProvider } from "./weather-provider";

const ENDPOINT = "https://api.openweathermap.org/data/2.5/weather";
const CACHE_SECONDS = 600;

// About one kilometre: nearby searches share a cached answer.
const COORDINATE_DECIMALS = 2;

const responseSchema = z.object({
  weather: z
    .array(z.object({ description: z.string(), icon: z.string() }))
    .min(1),
  main: z.object({ temp: z.number() }),
  dt: z.number(),
});

export function createOpenWeatherProvider(apiKey: string): WeatherProvider {
  return {
    name: "openweather",
    getCurrent: async ({ lat, lng }) => {
      const url = new URL(ENDPOINT);
      url.search = new URLSearchParams({
        lat: lat.toFixed(COORDINATE_DECIMALS),
        lon: lng.toFixed(COORDINATE_DECIMALS),
        units: "metric",
        lang: "pt_br",
        appid: apiKey,
      }).toString();

      const body = responseSchema.safeParse(
        await fetchUpstream(url, { cacheSeconds: CACHE_SECONDS }),
      );
      const conditions = body.data?.weather[0];
      if (!body.success || !conditions) {
        throw new AppError("UPSTREAM_ERROR", "The provider failed.", {
          detail: "Unexpected response format",
        });
      }

      return {
        temperatureC: body.data.main.temp,
        description: conditions.description,
        iconCode: conditions.icon,
        observedAt: new Date(body.data.dt * 1000).toISOString(),
        attribution: {
          label: "Weather data provided by OpenWeather",
          url: "https://openweathermap.org",
        },
      };
    },
  };
}
