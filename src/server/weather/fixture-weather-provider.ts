import "server-only";

import type { WeatherProvider } from "./weather-provider";

/** Invented conditions that get colder away from the equator. */
export const fixtureWeatherProvider: WeatherProvider = {
  name: "fixture",
  getCurrent: async ({ lat }) => ({
    temperatureC: 32 - Math.abs(lat) / 2,
    description: "céu limpo (dados de exemplo)",
    iconCode: "01d",
    observedAt: new Date().toISOString(),
    attribution: null,
  }),
};
