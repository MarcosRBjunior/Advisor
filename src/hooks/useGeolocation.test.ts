import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GEOLOCATION_TIMEOUT_MS, useGeolocation } from "./useGeolocation";

const getCurrentPosition = vi.fn<Geolocation["getCurrentPosition"]>();

function grant(latitude: number, longitude: number) {
  const onSuccess = getCurrentPosition.mock.calls[0]?.[0];
  onSuccess?.({ coords: { latitude, longitude } } as GeolocationPosition);
}

describe("useGeolocation", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    getCurrentPosition.mockReset();
    vi.stubGlobal("navigator", { geolocation: { getCurrentPosition } });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("asks once, even when the callback changes", async () => {
    const onSettled = vi.fn();
    const { rerender } = renderHook((callback) => useGeolocation(callback), {
      initialProps: onSettled,
    });
    rerender(vi.fn());

    await act(async () => grant(-22.36, -47.38));

    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expect(onSettled).toHaveBeenCalledExactlyOnceWith({
      lat: -22.36,
      lng: -47.38,
    });
  });

  it("reports null when permission is denied", async () => {
    const onSettled = vi.fn();
    renderHook(() => useGeolocation(onSettled));

    await act(async () =>
      getCurrentPosition.mock.calls[0]?.[1]?.({} as GeolocationPositionError),
    );

    expect(onSettled).toHaveBeenCalledExactlyOnceWith(null);
  });

  it("stops waiting for an unanswered prompt and ignores a late answer", async () => {
    const onSettled = vi.fn();
    renderHook(() => useGeolocation(onSettled));

    await act(() => vi.advanceTimersByTimeAsync(GEOLOCATION_TIMEOUT_MS));
    await act(async () => grant(-22.36, -47.38));

    expect(onSettled).toHaveBeenCalledExactlyOnceWith(null);
  });

  it("reports null when the browser has no support", async () => {
    vi.stubGlobal("navigator", {});
    const onSettled = vi.fn();

    await act(async () => renderHook(() => useGeolocation(onSettled)));

    expect(onSettled).toHaveBeenCalledExactlyOnceWith(null);
  });
});
