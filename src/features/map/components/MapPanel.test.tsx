import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useEffect } from "react";
import { describe, expect, it, vi } from "vitest";

import { samplePlace } from "../../../../tests/sample-place";
import { MapPanel } from "./MapPanel";

const map = vi.hoisted(() => ({
  zoom: 14,
  bounds: { south: -20, west: -44, north: -19.9, east: -43.9 },
}));

vi.mock("@react-google-maps/api", () => ({
  OVERLAY_MOUSE_TARGET: "overlayMouseTarget",
  OverlayViewF: ({ children }: { children: ReactNode }) => children,
  GoogleMap: function FakeGoogleMap(props: {
    children: ReactNode;
    onLoad: (instance: unknown) => void;
    onIdle: () => void;
  }) {
    const { children, onLoad, onIdle } = props;
    useEffect(
      () =>
        onLoad({
          getZoom: () => map.zoom,
          setZoom: () => {},
          getBounds: () => ({ toJSON: () => map.bounds }),
        }),
      [onLoad],
    );
    return (
      <div>
        <button onClick={onIdle}>stop moving</button>
        {children}
      </div>
    );
  },
}));

function renderPanel(props: Partial<Parameters<typeof MapPanel>[0]> = {}) {
  const handlers = {
    onAreaChange: vi.fn(),
    onInteraction: vi.fn(),
    onSelect: vi.fn(),
  };
  render(
    <MapPanel
      status="ready"
      center={{ lat: -19.93, lng: -43.93 }}
      places={[samplePlace()]}
      selectedPlaceId={null}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
}

describe("MapPanel", () => {
  it("reports the visible area when the map stops", async () => {
    map.zoom = 14;
    const { onAreaChange, onInteraction } = renderPanel();

    await userEvent.click(screen.getByText("stop moving"));

    expect(onAreaChange).toHaveBeenCalledExactlyOnceWith(map.bounds);
    expect(onInteraction).toHaveBeenCalled();
  });

  it("reports no area when zoomed out too far", async () => {
    map.zoom = 10;
    const { onAreaChange } = renderPanel();

    await userEvent.click(screen.getByText("stop moving"));

    expect(onAreaChange).toHaveBeenCalledExactlyOnceWith(null);
  });

  it("selects a place from its marker and skips places without position", async () => {
    const { onSelect } = renderPanel({
      places: [
        samplePlace({ id: "a", name: "Com posição" }),
        samplePlace({ id: "b", name: "Sem posição", coordinates: null }),
      ],
    });

    expect(screen.queryByText("Sem posição")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Com posição/ }));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith("a");
  });

  it("explains when the map cannot be loaded", () => {
    renderPanel({ status: "unavailable" });

    expect(
      screen.getByText("Não foi possível carregar o mapa."),
    ).toBeInTheDocument();
  });
});
