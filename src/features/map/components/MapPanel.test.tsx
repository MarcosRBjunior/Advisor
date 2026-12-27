import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, type Ref, useImperativeHandle } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { samplePlace } from "../../../../tests/sample-place";
import { MapPanel } from "./MapPanel";

const map = vi.hoisted(() => ({
  zoom: 13,
  west: -44,
  jumpTo: vi.fn(),
}));

vi.mock("react-map-gl/maplibre", () => ({
  Marker: ({ children }: { children: ReactNode }) => children,
  NavigationControl: () => null,
  Map: function FakeMap(props: {
    ref: Ref<unknown>;
    children: ReactNode;
    onMoveEnd: (event: unknown) => void;
    onError: (event: unknown) => void;
  }) {
    const instance = {
      getZoom: () => map.zoom,
      getBounds: () => ({
        getSouth: () => -20,
        getWest: () => map.west,
        getNorth: () => -19.9,
        getEast: () => map.west + 0.1,
      }),
      touchZoomRotate: { disableRotation: () => {} },
      keyboard: { disableRotation: () => {} },
    };
    useImperativeHandle(
      props.ref,
      () => ({ getMap: () => instance, jumpTo: map.jumpTo }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [],
    );
    return (
      <div>
        <button onClick={() => props.onMoveEnd({ target: instance })}>
          stop moving
        </button>
        <button onClick={() => props.onError({ target: instance })}>
          lose a tile
        </button>
        <button onClick={() => props.onError({ target: null })}>
          fail to start
        </button>
        {props.children}
      </div>
    );
  },
}));

beforeEach(() => {
  map.zoom = 13;
  map.west = -44;
  map.jumpTo.mockReset();
});

function renderPanel(props: Partial<Parameters<typeof MapPanel>[0]> = {}) {
  const handlers = {
    onAreaChange: vi.fn(),
    onFailure: vi.fn(),
    onInteraction: vi.fn(),
    onSelect: vi.fn(),
  };
  render(
    <MapPanel
      baseMap={{
        status: "ready",
        style: { version: 8, sources: {}, layers: [] },
      }}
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
    const { onAreaChange, onInteraction } = renderPanel();

    await userEvent.click(screen.getByText("stop moving"));

    expect(onAreaChange).toHaveBeenCalledExactlyOnceWith({
      south: -20,
      west: -44,
      north: -19.9,
      east: -43.9,
    });
    expect(onInteraction).toHaveBeenCalled();
  });

  it("reports no area when zoomed out too far", async () => {
    map.zoom = 9;
    const { onAreaChange } = renderPanel();

    await userEvent.click(screen.getByText("stop moving"));

    expect(onAreaChange).toHaveBeenCalledExactlyOnceWith(null);
  });

  it("reports real longitudes after going around the world", async () => {
    map.west = 316;
    const { onAreaChange } = renderPanel();

    await userEvent.click(screen.getByText("stop moving"));

    expect(onAreaChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ west: -44, east: -43.9 }),
    );
  });

  it("moves to the centre chosen by the application", () => {
    renderPanel();

    expect(map.jumpTo).toHaveBeenCalledExactlyOnceWith({
      center: { lat: -19.93, lng: -43.93 },
      zoom: 13,
    });
  });

  it("fails only when the map cannot start", async () => {
    const { onFailure } = renderPanel();

    await userEvent.click(screen.getByText("lose a tile"));
    expect(onFailure).not.toHaveBeenCalled();

    await userEvent.click(screen.getByText("fail to start"));
    expect(onFailure).toHaveBeenCalledOnce();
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
    renderPanel({ baseMap: { status: "unavailable" } });

    expect(
      screen.getByText("Não foi possível carregar o mapa."),
    ).toBeInTheDocument();
  });
});
