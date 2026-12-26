import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { network } from "../../../../tests/network";
import { sampleWeather } from "../../../../tests/sample-weather";
import type { Weather } from "../types";
import { CityWeather } from "./CityWeather";

function renderWith(weather: Weather) {
  network.use(
    http.get("*/api/weather", () => HttpResponse.json({ data: weather })),
  );
  render(
    <CityWeather
      cityName="Belo Horizonte"
      coordinates={{ lat: -19.92, lng: -43.94 }}
    />,
  );
  return screen.findByRole("region", { name: "Clima em Belo Horizonte" });
}

describe("CityWeather", () => {
  it("shows the current conditions", async () => {
    const card = await renderWith(sampleWeather());

    expect(card).toHaveTextContent("Belo Horizonte 24 °C, céu limpo");
    expect(card).toHaveTextContent("☀️");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it.each([
    ["01n", "🌙"],
    ["10n", "🌦️"],
    ["99d", "🌡️"],
  ])("maps the icon %s", async (iconCode, icon) => {
    expect(await renderWith(sampleWeather({ iconCode }))).toHaveTextContent(
      icon,
    );
  });

  it("never shows negative zero", async () => {
    expect(
      await renderWith(sampleWeather({ temperatureC: -0.3 })),
    ).toHaveTextContent(/ 0 °C/);
  });

  it("credits the source", async () => {
    await renderWith(
      sampleWeather({
        attribution: {
          label: "OpenWeather",
          url: "https://openweathermap.org",
        },
      }),
    );

    expect(screen.getByRole("link", { name: "OpenWeather" })).toHaveAttribute(
      "href",
      "https://openweathermap.org",
    );
  });
});
