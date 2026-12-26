"use client";

import { useReducer } from "react";

import { PlaceFilters } from "@/features/places/components/PlaceFilters";
import { PlaceList } from "@/features/places/components/PlaceList";
import { filterByRating } from "@/features/places/filter-places";
import { usePlaces } from "@/features/places/hooks/usePlaces";
import { messages } from "@/lib/messages";

import { exploreReducer, initialExploreState } from "./explore-reducer";
import { Header } from "./Header";

export function ExploreScreen() {
  const [{ category, minRating, bounds }, dispatch] = useReducer(
    exploreReducer,
    initialExploreState,
  );
  const { retry, ...places } = usePlaces({ category, bounds });
  const visiblePlaces =
    places.status === "success" ? filterByRating(places.places, minRating) : [];

  return (
    <div className="flex min-h-dvh flex-col md:h-dvh">
      <Header />
      <main className="grid min-h-0 flex-1 md:grid-cols-[24rem_1fr]">
        <section
          aria-labelledby="places-title"
          className="flex min-h-0 flex-col"
        >
          <div className="flex flex-col gap-4 p-4">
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
            <PlaceList
              state={places}
              visiblePlaces={visiblePlaces}
              onRetry={retry}
              onClearRating={() =>
                dispatch({ type: "minRatingChanged", minRating: null })
              }
            />
          </div>
        </section>
        <section
          aria-label={messages.map.title}
          className="hidden place-items-center border-l border-line bg-header text-ink-muted md:grid"
        >
          <p>{messages.map.pending}</p>
        </section>
      </main>
    </div>
  );
}
