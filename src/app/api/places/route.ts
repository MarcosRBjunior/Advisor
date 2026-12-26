import { AppError } from "@/server/http/app-error";
import { handleApi } from "@/server/http/handle-api";
import { getPlacesProvider } from "@/server/places/get-places-provider";
import { placesQuerySchema } from "@/server/places/places-query-schema";

export const GET = handleApi("/api/places", async ({ request, annotate }) => {
  const { searchParams } = new URL(request.url);
  const query = placesQuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!query.success) {
    throw new AppError(
      "INVALID_PARAMS",
      "Provide a valid category and an area of a supported size.",
    );
  }

  const provider = getPlacesProvider();
  annotate({ provider: provider.name });

  const places = await provider.search(query.data);
  annotate({ results: places.length });
  return places;
});
