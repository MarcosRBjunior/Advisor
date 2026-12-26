import "server-only";

import { z } from "zod";

import { PLACE_CATEGORIES, type PlacesQuery } from "@/features/places/types";
import { longitudeSpan } from "@/lib/geo";

import { latitudeParam, longitudeParam } from "../http/coordinate-schema";

/** Provisional: to be calibrated against real provider responses. */
export const MAX_SPAN_DEGREES = 5;

export const placesQuerySchema = z
  .object({
    category: z.enum(PLACE_CATEGORIES),
    south: latitudeParam,
    west: longitudeParam,
    north: latitudeParam,
    east: longitudeParam,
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
