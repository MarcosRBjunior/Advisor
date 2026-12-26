import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { messages } from "@/lib/messages";

import type { PlacesState } from "../hooks/usePlaces";
import type { Place } from "../types";
import { PlaceCard } from "./PlaceCard";

const SKELETON_COUNT = 3;

interface PlaceListProps {
  state: PlacesState;
  /** The places left after filtering, shared with the map. */
  visiblePlaces: Place[];
  selectedPlaceId: string | null;
  onRetry: () => void;
  onClearRating: () => void;
}

export function PlaceList(props: PlaceListProps) {
  return (
    <>
      <p role="status" className="sr-only">
        {describeStatus(props)}
      </p>
      <PlaceListContent {...props} />
    </>
  );
}

function describeStatus({ state, visiblePlaces }: PlaceListProps): string {
  if (state.status === "idle" || state.status === "loading")
    return messages.places.loading;
  if (state.status === "success") {
    return messages.places.found(visiblePlaces.length);
  }
  return "";
}

function PlaceListContent({
  state,
  visiblePlaces,
  selectedPlaceId,
  onRetry,
  onClearRating,
}: PlaceListProps) {
  switch (state.status) {
    case "idle":
    case "loading":
      return (
        <div className="flex flex-col gap-4">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <Skeleton key={index} className="h-72" />
          ))}
        </div>
      );
    case "error":
      return (
        <Notice
          role="alert"
          text={messages.error[state.code]}
          action={{ label: messages.places.retry, onClick: onRetry }}
        />
      );
    case "empty":
      return <Notice text={messages.places.empty} />;
    case "success":
      return visiblePlaces.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {visiblePlaces.map((place) => (
            <li key={place.id}>
              <PlaceCard
                place={place}
                isSelected={place.id === selectedPlaceId}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Notice
          text={messages.places.emptyFilter}
          action={{
            label: messages.filters.clearRating,
            onClick: onClearRating,
          }}
        />
      );
  }
}
