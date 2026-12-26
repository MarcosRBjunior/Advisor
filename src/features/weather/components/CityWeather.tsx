import { Skeleton } from "@/components/ui/Skeleton";
import type { Coordinates } from "@/lib/geo";
import { messages } from "@/lib/messages";

import { useWeather } from "../hooks/useWeather";

const text = messages.weather;

// Keyed by the condition; the trailing "d" or "n" of the code means day or night.
const ICONS: Record<string, string> = {
  "01": "☀️",
  "02": "🌤️",
  "03": "☁️",
  "04": "☁️",
  "09": "🌧️",
  "10": "🌦️",
  "11": "⛈️",
  "13": "❄️",
  "50": "🌫️",
};

function iconFor(code: string): string {
  return code === "01n" ? "🌙" : (ICONS[code.slice(0, 2)] ?? "🌡️");
}

interface CityWeatherProps {
  cityName: string;
  coordinates: Coordinates;
}

export function CityWeather({ cityName, coordinates }: CityWeatherProps) {
  const state = useWeather(coordinates);

  switch (state.status) {
    case "idle":
    case "loading":
      return <Skeleton className="h-16" />;
    case "error":
      return (
        <p className="rounded-lg border border-line bg-surface p-3 text-sm text-ink-muted">
          {text.unavailable}
        </p>
      );
    case "success": {
      const { temperatureC, description, iconCode, observedAt, attribution } =
        state.data;

      return (
        <section
          aria-label={text.title(cityName)}
          className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3"
        >
          <span aria-hidden="true" className="text-3xl">
            {iconFor(iconCode)}
          </span>
          <div className="min-w-0 text-sm">
            <p>
              <span className="font-semibold">{cityName}</span>{" "}
              {text.temperature(temperatureC)}, {description}
            </p>
            <p className="text-xs text-ink-muted">
              {text.observedAt(observedAt)}
              {attribution && (
                <>
                  {" · "}
                  <a
                    href={attribution.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    {attribution.label}
                  </a>
                </>
              )}
            </p>
          </div>
        </section>
      );
    }
  }
}
