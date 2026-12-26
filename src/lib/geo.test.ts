import { describe, expect, it } from "vitest";

import { containsPoint, longitudeSpan } from "./geo";

const city = { south: -20, west: -44, north: -19, east: -43 };
const acrossDateLine = { south: -20, west: 170, north: -10, east: -170 };

describe("containsPoint", () => {
  it.each([
    [{ lat: -19.5, lng: -43.5 }, true],
    [{ lat: -20, lng: -44 }, true],
    [{ lat: -18, lng: -43.5 }, false],
    [{ lat: -19.5, lng: -42 }, false],
  ])("checks %j against a regular area", (point, expected) => {
    expect(containsPoint(city, point)).toBe(expected);
  });

  it.each([
    [175, true],
    [-175, true],
    [180, true],
    [0, false],
  ])("checks longitude %d across the date line", (lng, expected) => {
    expect(containsPoint(acrossDateLine, { lat: -15, lng })).toBe(expected);
  });
});

it("measures the longitude span across the date line", () => {
  expect(longitudeSpan(city)).toBe(1);
  expect(longitudeSpan(acrossDateLine)).toBe(20);
});
