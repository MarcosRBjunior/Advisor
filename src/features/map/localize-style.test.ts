import type { StyleSpecification } from "maplibre-gl";
import { expect, it } from "vitest";

import { localizeStyle } from "./localize-style";

it("prefers Portuguese names and keeps every other layer", () => {
  const style: StyleSpecification = {
    version: 8,
    sources: {},
    layers: [
      { id: "background", type: "background" },
      {
        id: "city",
        type: "symbol",
        source: "map",
        layout: { "text-field": ["get", "name_en"], "text-size": 12 },
      },
      {
        id: "road-number",
        type: "symbol",
        source: "map",
        layout: { "text-field": ["to-string", ["get", "ref"]] },
      },
    ],
  };

  const [background, city, roadNumber] = localizeStyle(style).layers;

  expect(background).toBe(style.layers[0]);
  expect(roadNumber).toBe(style.layers[2]);
  expect(city).toMatchObject({
    layout: {
      "text-field": [
        "coalesce",
        ["get", "name:pt"],
        ["get", "name:latin"],
        ["get", "name"],
      ],
      "text-size": 12,
    },
  });
});
