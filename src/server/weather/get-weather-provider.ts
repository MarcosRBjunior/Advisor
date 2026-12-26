import "server-only";

import { getEnv } from "../env";
import { fixtureWeatherProvider } from "./fixture-weather-provider";
import { createOpenWeatherProvider } from "./openweather-provider";
import type { WeatherProvider } from "./weather-provider";

/** Real weather only needs a key, so its presence selects the provider. */
export function getWeatherProvider(): WeatherProvider {
  const { OPENWEATHER_API_KEY: apiKey } = getEnv();

  return apiKey ? createOpenWeatherProvider(apiKey) : fixtureWeatherProvider;
}
