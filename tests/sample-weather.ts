import type { Weather } from "@/features/weather/types";

export function sampleWeather(overrides: Partial<Weather> = {}): Weather {
  return {
    temperatureC: 24.4,
    description: "céu limpo",
    iconCode: "01d",
    observedAt: "2026-12-25T15:00:00.000Z",
    attribution: null,
    ...overrides,
  };
}
