import { describe, expect, it } from "vitest";

import { exploreReducer, initialExploreState } from "./explore-reducer";

const area = { south: -20, west: -44, north: -19.9, east: -43.9 };
const position = { lat: -22.36, lng: -47.38 };

describe("exploreReducer", () => {
  it("moves to the visitor and discards the previous area", () => {
    const state = exploreReducer(
      { ...initialExploreState, area },
      { type: "locationSettled", position },
    );

    expect(state).toMatchObject({
      center: position,
      area: null,
      isLocating: false,
    });
  });

  it("keeps the default place when the location is unknown", () => {
    const state = exploreReducer(
      { ...initialExploreState, area },
      { type: "locationSettled", position: null },
    );

    expect(state).toMatchObject({
      center: initialExploreState.center,
      area,
      isLocating: false,
    });
  });

  it("ignores a late position after the visitor moved the map", () => {
    const moved = exploreReducer(initialExploreState, {
      type: "mapInteracted",
    });

    expect(exploreReducer(moved, { type: "locationSettled", position })).toBe(
      moved,
    );
  });

  it("moves to the destination, even before the location is known", () => {
    const destination = {
      id: "bh",
      name: "Belo Horizonte",
      coordinates: { lat: -19.92, lng: -43.94 },
    };
    const state = exploreReducer(
      { ...initialExploreState, area },
      { type: "destinationSelected", destination },
    );

    expect(state).toMatchObject({
      center: destination.coordinates,
      area: null,
    });
    expect(exploreReducer(state, { type: "locationSettled", position })).toBe(
      state,
    );
  });

  it("tells a wide area apart from an unknown one", () => {
    expect(initialExploreState.isAreaTooWide).toBe(false);
    expect(
      exploreReducer(initialExploreState, { type: "areaChanged", area: null }),
    ).toMatchObject({ area: null, isAreaTooWide: true });
  });
});
