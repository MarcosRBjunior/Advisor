import "server-only";

import type { Weather } from "@/features/weather/types";
import type { Coordinates } from "@/lib/geo";

export interface WeatherProvider {
  readonly name: string;
  getCurrent: (coordinates: Coordinates) => Promise<Weather>;
}
