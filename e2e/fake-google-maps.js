// Minimal stand-in for the Google Maps script, so tests need no key or network.
(() => {
  const listeners = new WeakMap();
  const emit = (target, name) =>
    (listeners.get(target)?.[name] ?? []).forEach((listener) => listener());

  class LatLng {
    constructor(lat, lng) {
      this.value = typeof lat === "object" ? lat : { lat, lng };
    }
    lat = () => this.value.lat;
    lng = () => this.value.lng;
    toJSON = () => this.value;
  }

  class FakeMap {
    constructor(element, { zoom = 14 } = {}) {
      this.zoom = zoom;
      this.center = { lat: 0, lng: 0 };
      this.overlays = new Set();

      element.style.position = "relative";
      element.style.overflow = "hidden";
      this.element = element;
      this.pane = element.appendChild(document.createElement("div"));
      const zoomOut = element.appendChild(document.createElement("button"));
      zoomOut.textContent = "zoom out";
      zoomOut.style.cssText = "position:absolute;right:0;bottom:0";
      zoomOut.onclick = () => this.setZoom(this.zoom - 1);

      element.addEventListener("mousedown", (start) => {
        const origin = this.center;
        const move = (event) => {
          this.center = {
            lat: origin.lat + (event.clientY - start.clientY) * this.scale(),
            lng: origin.lng - (event.clientX - start.clientX) * this.scale(),
          };
          this.draw();
        };
        const stop = () => {
          removeEventListener("mousemove", move);
          this.settle();
        };
        addEventListener("mousemove", move);
        addEventListener("mouseup", stop, { once: true });
      });
    }

    scale = () => 360 / (256 * 2 ** this.zoom);
    getZoom = () => this.zoom;
    setOptions() {}
    setZoom(zoom) {
      this.zoom = zoom;
      this.settle();
    }
    setCenter(center) {
      this.center = new LatLng(center).toJSON();
      this.settle();
    }
    getBounds() {
      const { clientWidth, clientHeight } = this.element;
      const height = (clientHeight / 2) * this.scale();
      const width = (clientWidth / 2) * this.scale();
      const { lat, lng } = this.center;
      return {
        toJSON: () => ({
          south: lat - height,
          north: lat + height,
          west: lng - width,
          east: lng + width,
        }),
      };
    }
    draw() {
      this.overlays.forEach((overlay) => overlay.draw());
    }
    settle() {
      this.draw();
      clearTimeout(this.timer);
      this.timer = setTimeout(() => emit(this, "idle"), 50);
    }
  }

  class OverlayView {
    setMap(map) {
      this.map?.overlays.delete(this);
      if (this.map && !map) this.onRemove();
      this.map = map;
      if (!map) return;
      map.overlays.add(this);
      this.onAdd();
      this.draw();
    }
    getPanes = () => ({ overlayMouseTarget: this.map.pane });
    getProjection = () => ({
      fromLatLngToDivPixel: (point) => {
        const { center, element } = this.map;
        const scale = this.map.scale();
        return {
          x: element.clientWidth / 2 + (point.lng() - center.lng) / scale,
          y: element.clientHeight / 2 - (point.lat() - center.lat) / scale,
        };
      },
    });
  }

  const cities = [
    { name: "Rio de Janeiro", region: "RJ, Brasil", lat: -22.91, lng: -43.2 },
    { name: "Rio Branco", region: "AC, Brasil", lat: -9.97, lng: -67.8 },
  ];

  const places = {
    AutocompleteSessionToken: class {},
    AutocompleteSuggestion: {
      fetchAutocompleteSuggestions: async ({ input }) => ({
        suggestions: cities
          .filter(({ name }) => name.startsWith(input))
          .map(({ name, region, lat, lng }) => ({
            placePrediction: {
              placeId: name,
              text: { text: `${name}, ${region}` },
              mainText: { text: name },
              secondaryText: { text: region },
              toPlace: () => ({
                fetchFields: async () => {},
                location: new LatLng(lat, lng),
              }),
            },
          })),
      }),
    },
  };

  // The loader already created google.maps, with the callback to call when done.
  Object.assign(window.google.maps, {
    Map: FakeMap,
    LatLng,
    LatLngBounds: class {},
    OverlayView,
    importLibrary: async () => places,
    event: {
      addListener: (target, name, listener) => {
        const byName = listeners.get(target) ?? {};
        listeners.set(target, byName);
        (byName[name] ??= []).push(listener);
        return { target, name, listener };
      },
      removeListener: ({ target, name, listener }) => {
        const byName = listeners.get(target);
        byName[name] = byName[name].filter((item) => item !== listener);
      },
    },
  });
  window.google.maps.__ib__();
})();
