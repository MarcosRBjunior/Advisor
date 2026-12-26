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
  if (state.status === "loading") return messages.places.loading;
  if (state.status === "success") {
    return messages.places.found(visiblePlaces.length);
  }
  return "";
}

function PlaceListContent({
  state,
  visiblePlaces,
  onRetry,
  onClearRating,
}: PlaceListProps) {
  switch (state.status) {
    case "idle":
      return null;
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
              <PlaceCard place={place} />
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

interface NoticeProps {
  text: string;
  role?: "alert";
  action?: { label: string; onClick: () => void };
}

function Notice({ text, role, action }: NoticeProps) {
  return (
    <div
      role={role}
      className="flex flex-col items-center gap-3 rounded-lg border border-line bg-surface p-6 text-center"
    >
      <p>{text}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
