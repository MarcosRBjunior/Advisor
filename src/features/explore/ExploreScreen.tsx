"use client";

import { useCallback, useReducer, useState } from "react";

import { Notice } from "@/components/ui/Notice";
import { SearchBox } from "@/features/destinations/components/SearchBox";
import { MapPanel } from "@/features/map/components/MapPanel";
import { useGoogleMaps } from "@/features/map/hooks/useGoogleMaps";
import { PlaceFilters } from "@/features/places/components/PlaceFilters";
import { PlaceList } from "@/features/places/components/PlaceList";
import { filterByRating } from "@/features/places/filter-places";
import { usePlaces } from "@/features/places/hooks/usePlaces";
import { CityWeather } from "@/features/weather/components/CityWeather";
import { useGeolocation } from "@/hooks/useGeolocation";
import { boundsAround, type Coordinates } from "@/lib/geo";
import { messages } from "@/lib/messages";

import {
  canSearchArea,
  exploreReducer,
  initialExploreState,
} from "./explore-reducer";
import { Header } from "./Header";
import { LegalLinks } from "./LegalLinks";

/** Half the side, in degrees, of the area searched when there is no map. */
const AREA_WITHOUT_MAP = 0.05;

/**
 * Both panels share one cell on small screens. The hidden one keeps its size,
 * so the map neither reloads nor loses its visible area.
 */
const PANEL = "max-md:[grid-area:1/1]";

export function ExploreScreen() {
  const [state, dispatch] = useReducer(exploreReducer, initialExploreState);
  const { category, minRating, center, selectedPlaceId, destination } = state;

  // Only matters on small screens, where the list and the map take turns.
  const [isMapShown, setIsMapShown] = useState(false);

  const mapStatus = useGoogleMaps();
  useGeolocation(
    useCallback(
      (position: Coordinates | null) =>
        dispatch({ type: "locationSettled", position }),
      [],
    ),
  );

  const area =
    mapStatus === "unavailable"
      ? boundsAround(center, AREA_WITHOUT_MAP)
      : state.area;
  const { retry, ...places } = usePlaces(
    area && !state.isLocating ? { category, bounds: area } : null,
  );
  // The list and the map must always show the same places.
  const visiblePlaces =
    places.status === "success" ? filterByRating(places.places, minRating) : [];

  return (
    <div className="flex h-dvh flex-col">
      <Header>
        <SearchBox
          isAvailable={mapStatus !== "unavailable"}
          onSelect={(destination) =>
            dispatch({ type: "destinationSelected", destination })
          }
        />
      </Header>
      <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] md:grid-cols-[24rem_1fr]">
        <button
          type="button"
          onClick={() => setIsMapShown(!isMapShown)}
          className="fixed bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-full bg-accent px-5 py-3 font-medium text-surface shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
        >
          {isMapShown ? messages.view.showList : messages.view.showMap}
        </button>
        <section
          aria-labelledby="places-title"
          className={`${PANEL} flex min-h-0 flex-col ${isMapShown ? "max-md:invisible" : ""}`}
        >
          <div className="flex flex-col gap-4 p-4">
            {destination && (
              <CityWeather
                cityName={destination.name}
                coordinates={destination.coordinates}
              />
            )}
            <h2 id="places-title" className="text-xl font-semibold">
              {messages.category[category]}
            </h2>
            <PlaceFilters
              category={category}
              minRating={minRating}
              onCategoryChange={(value) =>
                dispatch({ type: "categoryChanged", category: value })
              }
              onMinRatingChange={(value) =>
                dispatch({ type: "minRatingChanged", minRating: value })
              }
            />
          </div>
          <div
            // A new category starts from the top of the list.
            key={category}
            className="min-h-0 flex-1 overflow-y-auto px-4 pb-24 md:pb-4"
          >
            {state.isAreaTooWide && places.status === "idle" ? (
              <Notice text={messages.map.zoomIn} />
            ) : (
              <PlaceList
                state={places}
                visiblePlaces={visiblePlaces}
                selectedPlaceId={selectedPlaceId}
                onRetry={retry}
                onClearRating={() =>
                  dispatch({ type: "minRatingChanged", minRating: null })
                }
              />
            )}
            <LegalLinks />
          </div>
        </section>
        <section
          aria-label={messages.map.title}
          className={`${PANEL} relative border-line bg-header md:border-l ${isMapShown ? "" : "max-md:invisible"}`}
        >
          <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex justify-center">
            {state.isAreaTooWide ? (
              <p
                role="status"
                className="rounded-full bg-surface px-4 py-2 text-sm shadow-lg"
              >
                {messages.map.zoomIn}
              </p>
            ) : (
              canSearchArea(state) && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: "areaSearched" })}
                  className="pointer-events-auto rounded-full bg-surface px-4 py-2 text-sm font-medium text-accent shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {messages.map.searchArea}
                </button>
              )
            )}
          </div>
          <MapPanel
            status={mapStatus}
            center={center}
            places={visiblePlaces}
            selectedPlaceId={selectedPlaceId}
            onAreaChange={(value) =>
              dispatch({ type: "areaChanged", area: value })
            }
            onInteraction={() => dispatch({ type: "mapInteracted" })}
            onSelect={(placeId) => dispatch({ type: "placeSelected", placeId })}
          />
        </section>
      </main>
    </div>
  );
}
