import "server-only";

import { z } from "zod";

import { PLACE_CATEGORIES, type PlacesQuery } from "@/features/places/types";
import { longitudeSpan } from "@/lib/geo";

/** Provisional: to be calibrated against real provider responses. */
export const MAX_SPAN_DEGREES = 5;

const degrees = (limit: number) =>
  // Number("") is 0, so blank values must be rejected before converting.
  z
    .string()
    .trim()
    .min(1)
    .pipe(z.coerce.number<string>().min(-limit).max(limit));

export const placesQuerySchema = z
  .object({
    category: z.enum(PLACE_CATEGORIES),
    south: degrees(90),
    west: degrees(180),
    north: degrees(90),
    east: degrees(180),
  })
  .transform(({ category, ...bounds }): PlacesQuery => ({ category, bounds }))
  .refine(({ bounds }) => bounds.south < bounds.north, {
    message: "south must be lower than north",
  })
  .refine(({ bounds }) => bounds.west !== bounds.east, {
    message: "west and east must differ",
  })
  .refine(
    ({ bounds }) =>
      bounds.north - bounds.south <= MAX_SPAN_DEGREES &&
      longitudeSpan(bounds) <= MAX_SPAN_DEGREES,
    { message: `the area must not exceed ${MAX_SPAN_DEGREES} degrees` },
  );
