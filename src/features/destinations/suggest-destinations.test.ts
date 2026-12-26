import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { suggestDestinations } from "./suggest-destinations";

const fetchFields = vi.fn();
const fetchSuggestions = vi.fn();
const location = { toJSON: () => ({ lat: -19.92, lng: -43.94 }) };

class AutocompleteSessionToken {}

beforeEach(() => {
  fetchFields.mockReset().mockResolvedValue(undefined);
  fetchSuggestions.mockReset().mockResolvedValue({
    suggestions: [
      { placePrediction: null },
      {
        placePrediction: {
          placeId: "bh",
          text: { text: "Belo Horizonte, MG, Brasil" },
          mainText: { text: "Belo Horizonte" },
          secondaryText: { text: "MG, Brasil" },
          toPlace: () => ({ fetchFields, location }),
        },
      },
    ],
  });
  vi.stubGlobal("google", {
    maps: {
      importLibrary: async () => ({
        AutocompleteSessionToken,
        AutocompleteSuggestion: {
          fetchAutocompleteSuggestions: fetchSuggestions,
        },
      }),
    },
  });
});

afterEach(() => vi.unstubAllGlobals());

const usedToken = (call: number): unknown =>
  fetchSuggestions.mock.calls[call]?.[0].sessionToken;

it("converts predictions and requests only the billed field it needs", async () => {
  const [suggestion, ...others] = await suggestDestinations("Belo");

  expect(others).toEqual([]);
  expect(suggestion).toMatchObject({
    name: "Belo Horizonte",
    region: "MG, Brasil",
  });
  expect(fetchFields).not.toHaveBeenCalled();

  await expect(suggestion?.resolve()).resolves.toEqual({
    id: "bh",
    name: "Belo Horizonte",
    coordinates: { lat: -19.92, lng: -43.94 },
  });
  expect(fetchFields).toHaveBeenCalledExactlyOnceWith({ fields: ["location"] });
});

it("keeps one session until a destination is selected", async () => {
  await suggestDestinations("Bel");
  const [suggestion] = await suggestDestinations("Belo");
  await suggestion?.resolve();
  await suggestDestinations("Rio");

  expect(usedToken(0)).toBeInstanceOf(AutocompleteSessionToken);
  expect(usedToken(1)).toBe(usedToken(0));
  expect(usedToken(2)).not.toBe(usedToken(0));
});
