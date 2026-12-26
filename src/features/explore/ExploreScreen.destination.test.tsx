import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, expect, it, vi } from "vitest";

import { network } from "../../../tests/network";
import { samplePlace } from "../../../tests/sample-place";
import { sampleWeather } from "../../../tests/sample-weather";
import { ExploreScreen } from "./ExploreScreen";

vi.mock("@/features/map/hooks/useGoogleMaps", () => ({
  useGoogleMaps: () => "ready",
}));

vi.mock("@/features/map/components/MapPanel", () => ({
  MapPanel: ({ onAreaChange }: { onAreaChange: (area: unknown) => void }) => (
    <button
      onClick={() =>
        onAreaChange({ south: -20, west: -44, north: -19.9, east: -43.9 })
      }
    >
      stop moving
    </button>
  ),
}));

vi.mock("@/features/destinations/suggest-destinations", () => ({
  suggestDestinations: async () => [
    {
      id: "bh",
      name: "Belo Horizonte",
      region: "MG",
      resolve: async () => ({
        id: "bh",
        name: "Belo Horizonte",
        coordinates: { lat: -19.92, lng: -43.94 },
      }),
    },
  ],
}));

const weatherRequests = vi.fn();

beforeEach(() => {
  weatherRequests.mockReset();
  network.use(
    http.get("*/api/places", () =>
      HttpResponse.json({ data: [samplePlace()] }),
    ),
  );
});

function serveWeather(respond: () => Response) {
  network.use(
    http.get("*/api/weather", () => {
      weatherRequests();
      return respond();
    }),
  );
}

async function searchCity() {
  await userEvent.type(
    screen.getByRole("combobox", { name: /destino/ }),
    "Belo",
  );
  await userEvent.click(
    await screen.findByRole("option", { name: /Belo Horizonte/ }),
  );
  await userEvent.click(screen.getByText("stop moving"));
}

it("shows the weather only for a searched city and keeps it while exploring", async () => {
  serveWeather(() => HttpResponse.json({ data: sampleWeather() }));
  render(<ExploreScreen />);
  await userEvent.click(screen.getByText("stop moving"));
  await screen.findByText("Los Italians");
  expect(weatherRequests).not.toHaveBeenCalled();

  await searchCity();
  await screen.findByRole("region", { name: "Clima em Belo Horizonte" });
  await userEvent.click(screen.getByText("stop moving"));

  expect(weatherRequests).toHaveBeenCalledOnce();
});

it("keeps the places when the weather fails", async () => {
  serveWeather(() => HttpResponse.error());
  render(<ExploreScreen />);

  await searchCity();

  expect(await screen.findByText("Clima indisponível.")).toBeInTheDocument();
  expect(await screen.findByText("Los Italians")).toBeInTheDocument();
});
