import "server-only";

import { z } from "zod";

const degrees = (limit: number) =>
  // Number("") is 0, so blank values must be rejected before converting.
  z
    .string()
    .trim()
    .min(1)
    .pipe(z.coerce.number<string>().min(-limit).max(limit));

export const latitudeParam = degrees(90);
export const longitudeParam = degrees(180);
