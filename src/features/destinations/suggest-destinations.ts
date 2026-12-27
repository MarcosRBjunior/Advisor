import type { SuggestDestinations } from "./types";

const SEARCH_URL = "https://geocoding-api.open-meteo.com/v1/search";
const TIMEOUT_MS = 8_000;
const MAX_SUGGESTIONS = 5;

interface City {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  /** GeoNames type of place: "PPL" and its variations are towns. */
  feature_code: string;
  admin1?: string;
  country?: string;
  population?: number;
}

// Districts inside a city share the prefix of towns.
const isTown = ({ feature_code }: City) =>
  feature_code.startsWith("PPL") && feature_code !== "PPLX";

/** Suggests cities, with names in Portuguese. */
export const suggestDestinations: SuggestDestinations = async (input) => {
  const query = new URLSearchParams({
    name: input,
    language: "pt",
    // Asks for more than needed because some results are left out.
    count: "20",
  });
  const response = await fetch(`${SEARCH_URL}?${query}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`City search failed: ${response.status}`);

  // The service leaves `results` out when it finds nothing.
  const { results = [] } = (await response.json()) as { results?: City[] };

  return (
    results
      .filter(isTown)
      // Hamlets often have no population and hide the well-known cities.
      .sort((a, b) => Number(!a.population) - Number(!b.population))
      .slice(0, MAX_SUGGESTIONS)
      .map(({ id, name, latitude, longitude, admin1, country }) => ({
        id: String(id),
        name,
        region: [admin1, country].filter(Boolean).join(", "),
        coordinates: { lat: latitude, lng: longitude },
      }))
  );
};
