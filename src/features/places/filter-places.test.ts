import { expect, it } from "vitest";

import { samplePlace } from "../../../tests/sample-place";
import { filterByRating } from "./filter-places";

const places = [
  samplePlace({ id: "high", rating: 4.5 }),
  samplePlace({ id: "exact", rating: 4 }),
  samplePlace({ id: "low", rating: 3.9 }),
  samplePlace({ id: "unrated", rating: null }),
];

it("includes the chosen rating and hides unrated places", () => {
  expect(filterByRating(places, 4).map(({ id }) => id)).toEqual([
    "high",
    "exact",
  ]);
});

it("keeps every place without a filter", () => {
  expect(filterByRating(places, null)).toEqual(places);
});
