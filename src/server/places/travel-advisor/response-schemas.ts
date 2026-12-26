import "server-only";

import { z } from "zod";

const text = z.object({ string: z.string() });

export const cardSchema = z.object({
  stableDiffingType: z.string(),
  saveId: z.object({ id: z.string().min(1) }),
  cardTitle: z.object({ string: z.string().trim().min(1) }),
  cardPhoto: z
    .object({ sizes: z.object({ urlTemplate: z.string() }) })
    .nullish()
    .catch(null),
  bubbleRating: z
    .object({
      rating: z.number().min(0).max(5),
      numberReviews: text.nullish(),
    })
    .nullish()
    .catch(null),
});

export const pinSchema = z.object({
  stableDiffingType: z.string(),
  geoPoint: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  }),
});

export type Card = z.infer<typeof cardSchema>;
export type Pin = z.infer<typeof pinSchema>;

// Items stay unknown here, so that a malformed one does not discard the rest.
const mapSectionsSchema = z.object({
  mapSections: z.array(
    z.object({
      content: z.array(z.unknown()).nullish(),
      pins: z.array(z.unknown()).nullish(),
    }),
  ),
});

export const listResponseSchema = z.object({
  data: z.object({
    AppPresentation_queryAppListV2: z.array(mapSectionsSchema).min(1),
  }),
});

export const nearbyResponseSchema = z.object({
  data: z.object({ AppPresentation_queryNearToALocation: mapSectionsSchema }),
});

/** Keeps the items that match the schema. */
export function parseItems<Item>(
  schema: z.ZodType<Item>,
  items: unknown[],
): Item[] {
  return items.flatMap((item) => {
    const result = schema.safeParse(item);
    return result.success ? [result.data] : [];
  });
}
