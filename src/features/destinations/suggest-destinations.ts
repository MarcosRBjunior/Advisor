import type { SuggestDestinations } from "./types";

let sessionToken: google.maps.places.AutocompleteSessionToken | null = null;

/** Suggests cities. Requires the Google Maps script to be loaded. */
export const suggestDestinations: SuggestDestinations = async (input) => {
  const { AutocompleteSessionToken, AutocompleteSuggestion } =
    (await google.maps.importLibrary("places")) as google.maps.PlacesLibrary;

  // Typing and the final selection share a token to be billed as one session.
  sessionToken ??= new AutocompleteSessionToken();

  const { suggestions } =
    await AutocompleteSuggestion.fetchAutocompleteSuggestions({
      input,
      sessionToken,
      includedPrimaryTypes: ["(cities)"],
      language: "pt-BR",
    });

  return suggestions.flatMap(({ placePrediction }) => {
    if (!placePrediction) return [];

    const id = placePrediction.placeId;
    const name = placePrediction.mainText?.text ?? placePrediction.text.text;

    return {
      id,
      name,
      region: placePrediction.secondaryText?.text ?? "",
      resolve: async () => {
        // Loading the details ends the session, even when it fails.
        sessionToken = null;
        const place = placePrediction.toPlace();
        await place.fetchFields({ fields: ["location"] });
        if (!place.location) throw new Error("The place has no location");

        return { id, name, coordinates: place.location.toJSON() };
      },
    };
  });
};
