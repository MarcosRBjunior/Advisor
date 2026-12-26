import { GoogleMap } from "@react-google-maps/api";
import { useState } from "react";

import { Notice } from "@/components/ui/Notice";
import type { Place } from "@/features/places/types";
import type { Bounds, Coordinates } from "@/lib/geo";
import { messages } from "@/lib/messages";

import type { GoogleMapsStatus } from "../hooks/useGoogleMaps";
import { useZoomOnMove } from "../hooks/useZoomOnMove";
import { readArea } from "../read-area";
import { PlaceMarker } from "./PlaceMarker";

const INITIAL_ZOOM = 14;

const MAP_OPTIONS: google.maps.MapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  clickableIcons: false,
};

interface MapPanelProps {
  status: GoogleMapsStatus;
  center: Coordinates;
  places: Place[];
  selectedPlaceId: string | null;
  /** Called when the map stops moving. `null` means the area is too wide. */
  onAreaChange: (area: Bounds | null) => void;
  onInteraction: () => void;
  onSelect: (placeId: string) => void;
}

export function MapPanel({
  status,
  center,
  places,
  selectedPlaceId,
  onAreaChange,
  onInteraction,
  onSelect,
}: MapPanelProps) {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  useZoomOnMove(map, center, INITIAL_ZOOM);

  if (status === "loading") return null;

  if (status === "unavailable") {
    return (
      <div className="grid h-full place-items-center p-4">
        <Notice
          text={messages.map.unavailable}
          action={{
            label: messages.map.reload,
            // The Google script can only be loaded once per page.
            onClick: () => window.location.reload(),
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="h-full"
      onPointerDownCapture={onInteraction}
      onWheelCapture={onInteraction}
      onKeyDownCapture={onInteraction}
    >
      <GoogleMap
        mapContainerClassName="h-full"
        center={center}
        zoom={INITIAL_ZOOM}
        options={MAP_OPTIONS}
        onLoad={setMap}
        onIdle={() => {
          if (map) onAreaChange(readArea(map));
        }}
      >
        {places.map(
          (place) =>
            place.coordinates && (
              <PlaceMarker
                key={place.id}
                place={place}
                position={place.coordinates}
                isSelected={place.id === selectedPlaceId}
                onSelect={onSelect}
              />
            ),
        )}
      </GoogleMap>
    </div>
  );
}
