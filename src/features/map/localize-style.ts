import type { StyleSpecification } from "maplibre-gl";

/** The style prefers English names, so put Portuguese ones first. */
export function localizeStyle(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((layer) => {
      if (layer.type !== "symbol") return layer;

      const label = layer.layout?.["text-field"];
      if (!label || !JSON.stringify(label).includes("name")) return layer;

      return {
        ...layer,
        layout: {
          ...layer.layout,
          "text-field": [
            "coalesce",
            ["get", "name:pt"],
            // Local names suit places without a translation, such as streets.
            ["get", "name:latin"],
            ["get", "name"],
          ],
        },
      };
    }),
  };
}
