import { useEffect, useState } from "react";

import { useDebouncedValue } from "@/hooks/useDebouncedValue";

import type { DestinationSuggestion, SuggestDestinations } from "../types";

export const SEARCH_DEBOUNCE_MS = 300;
export const MIN_SEARCH_LENGTH = 3;

export type SuggestionsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; suggestions: DestinationSuggestion[] };

/** Suggests destinations once typing pauses. Pass "" to search nothing. */
export function useDestinationSuggestions(
  text: string,
  suggest: SuggestDestinations,
): SuggestionsState {
  const input = text.trim();
  const debouncedInput = useDebouncedValue(input, SEARCH_DEBOUNCE_MS);
  const [settled, setSettled] = useState<{
    input: string;
    state: SuggestionsState;
  } | null>(null);

  const isSearchable = input.length >= MIN_SEARCH_LENGTH;
  const isReady = isSearchable && input === debouncedInput;

  useEffect(() => {
    if (!isReady) return;

    let isStale = false;
    const settle = (state: SuggestionsState) => {
      if (!isStale) setSettled({ input, state });
    };

    suggest(input).then(
      (suggestions) => settle({ status: "success", suggestions }),
      () => settle({ status: "error" }),
    );

    return () => {
      isStale = true;
    };
  }, [input, isReady, suggest]);

  if (!isSearchable) return { status: "idle" };
  return settled?.input === input ? settled.state : { status: "loading" };
}
