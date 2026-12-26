import { z } from "zod";

import { AppError } from "@/server/http/app-error";
import { latitudeParam, longitudeParam } from "@/server/http/coordinate-schema";
import { handleApi } from "@/server/http/handle-api";
import { getWeatherProvider } from "@/server/weather/get-weather-provider";

const querySchema = z.object({ lat: latitudeParam, lng: longitudeParam });

export const GET = handleApi("/api/weather", async ({ request, annotate }) => {
  const { searchParams } = new URL(request.url);
  const coordinates = querySchema.safeParse(Object.fromEntries(searchParams));

  if (!coordinates.success) {
    throw new AppError("INVALID_PARAMS", "Provide valid lat and lng values.");
  }

  const provider = getWeatherProvider();
  annotate({ provider: provider.name });

  return provider.getCurrent(coordinates.data);
});
