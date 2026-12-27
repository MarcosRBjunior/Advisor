import "maplibre-gl/dist/maplibre-gl.css";

import { useState } from "react";
import {
  Map as BaseMapView,
  type MapRef,
  NavigationControl,
} from "react-map-gl/maplibre";

import { Notice } from "@/components/ui/Notice";
import type { Place } from "@/features/places/types";
import type { Bounds, Coordinates } from "@/lib/geo";
import { messages } from "@/lib/messages";

import type { BaseMap } from "../hooks/useBaseMap";
import { useMapCamera } from "../hooks/useMapCamera";
import { readArea } from "../read-area";
import { PlaceMarker } from "./PlaceMarker";

const INITIAL_ZOOM = 13;

// Bundlers hide the location of the library, so it cannot find its own worker.
const WORKER_URL = new URL(
  "maplibre-gl/dist/maplibre-gl-worker.mjs",
  import.meta.url,
).toString();

interface MapPanelProps {
  baseMap: BaseMap;
  center: Coordinates;
  places: Place[];
  selectedPlaceId: string | null;
  /** Called when the map stops moving. `null` means the area is too wide. */
  onAreaChange: (area: Bounds | null) => void;
  /** Called when the browser cannot draw the map. */
  onFailure: () => void;
  onInteraction: () => void;
  onSelect: (placeId: string) => void;
}

export function MapPanel({
  baseMap,
  center,
  places,
  selectedPlaceId,
  onAreaChange,
  onFailure,
  onInteraction,
  onSelect,
}: MapPanelProps) {
  const [map, setMap] = useState<MapRef | null>(null);
  useMapCamera(map, center, INITIAL_ZOOM);

  if (baseMap.status === "loading") return null;

  if (baseMap.status === "unavailable") {
    return (
      <div className="grid h-full place-items-center p-4">
        <Notice
          text={messages.map.unavailable}
          action={{
            label: messages.map.reload,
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
      <BaseMapView
        ref={setMap}
        mapStyle={baseMap.style}
        workerUrl={WORKER_URL}
        initialViewState={{
          latitude: center.lat,
          longitude: center.lng,
          zoom: INITIAL_ZOOM,
        }}
        locale={messages.map.controls}
        dragRotate={false}
        touchPitch={false}
        onMoveEnd={({ target }) => onAreaChange(readArea(target))}
        onError={({ target }) => {
          // Without a map it never started; otherwise only a piece is missing.
          if (!target) onFailure();
        }}
      >
        <NavigationControl position="bottom-right" showCompass={false} />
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
      </BaseMapView>
    </div>
  );
}
