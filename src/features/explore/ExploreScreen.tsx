"use client";

import { useCallback, useReducer } from "react";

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

import { exploreReducer, initialExploreState } from "./explore-reducer";
import { Header } from "./Header";

/** Half the side, in degrees, of the area searched when there is no map. */
const AREA_WITHOUT_MAP = 0.05;

export function ExploreScreen() {
  const [state, dispatch] = useReducer(exploreReducer, initialExploreState);
  const { category, minRating, center, selectedPlaceId, destination } = state;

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
    <div className="flex min-h-dvh flex-col md:h-dvh">
      <Header>
        <SearchBox
          isAvailable={mapStatus !== "unavailable"}
          onSelect={(destination) =>
            dispatch({ type: "destinationSelected", destination })
          }
        />
      </Header>
      <main className="grid min-h-0 flex-1 md:grid-cols-[24rem_1fr]">
        <section
          aria-labelledby="places-title"
          className="flex min-h-0 flex-col"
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
            className="min-h-0 flex-1 overflow-y-auto px-4 pb-4"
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
          </div>
        </section>
        <section
          aria-label={messages.map.title}
          className="order-first h-[45dvh] border-line bg-header md:order-none md:h-auto md:border-l"
        >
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
