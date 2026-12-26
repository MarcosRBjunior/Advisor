import { OVERLAY_MOUSE_TARGET, OverlayViewF } from "@react-google-maps/api";

import { FallbackImage } from "@/components/ui/FallbackImage";
import { Rating } from "@/components/ui/Rating";
import type { Place } from "@/features/places/types";
import type { Coordinates } from "@/lib/geo";
import { messages } from "@/lib/messages";

interface PlaceMarkerProps {
  place: Place;
  position: Coordinates;
  isSelected: boolean;
  onSelect: (placeId: string) => void;
}

/** Centres the card above its coordinates. */
const placeAbovePoint = (width: number, height: number) => ({
  x: -width / 2,
  y: -height,
});

export function PlaceMarker({
  place,
  position,
  isSelected,
  onSelect,
}: PlaceMarkerProps) {
  return (
    <OverlayViewF
      mapPaneName={OVERLAY_MOUSE_TARGET}
      position={position}
      getPixelPositionOffset={placeAbovePoint}
      zIndex={isSelected ? 1 : 0}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelect(place.id)}
        className="flex w-24 cursor-pointer flex-col gap-1 rounded-md border-2 border-surface bg-surface p-1 text-left text-xs text-ink shadow-md focus-visible:outline-2 focus-visible:outline-accent aria-pressed:border-accent"
      >
        <span className="line-clamp-2 font-medium">{place.name}</span>
        <FallbackImage
          src={place.imageUrl}
          alt={messages.place.photo(place.name)}
          sizes="6rem"
          className="h-12 w-full"
        />
        <Rating value={place.rating} />
      </button>
    </OverlayViewF>
  );
}
