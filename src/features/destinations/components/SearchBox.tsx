import { type KeyboardEvent, useId, useState } from "react";

import { messages } from "@/lib/messages";

import { useDestinationSuggestions } from "../hooks/useDestinationSuggestions";
import { suggestDestinations } from "../suggest-destinations";
import type {
  Destination,
  DestinationSuggestion,
  SuggestDestinations,
} from "../types";

interface SearchBoxProps {
  isAvailable: boolean;
  onSelect: (destination: Destination) => void;
  suggest?: SuggestDestinations;
}

const text = messages.destination;

export function SearchBox({
  isAvailable,
  onSelect,
  suggest = suggestDestinations,
}: SearchBoxProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);

  // A closed list needs no suggestions, so a selected name is not searched.
  const state = useDestinationSuggestions(isOpen ? query : "", suggest);
  const suggestions = state.status === "success" ? state.suggestions : [];
  const active = suggestions[activeIndex];

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;

  const select = async (suggestion: DestinationSuggestion) => {
    setQuery(suggestion.name);
    setIsOpen(false);
    try {
      onSelect(await suggestion.resolve());
    } catch {
      setHasFailed(true);
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (!active) return;

    const { length } = suggestions;
    switch (event.key) {
      case "ArrowDown":
        setActiveIndex((activeIndex + 1) % length);
        break;
      case "ArrowUp":
        setActiveIndex((activeIndex - 1 + length) % length);
        break;
      case "Enter":
        void select(active);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const status = hasFailed
    ? text.failed
    : {
        idle: "",
        loading: text.loading,
        error: text.failed,
        success: suggestions.length > 0 ? "" : text.empty,
      }[state.status];

  return (
    <div className="relative w-full sm:w-72">
      <input
        type="search"
        role="combobox"
        aria-label={text.label}
        aria-autocomplete="list"
        aria-expanded={suggestions.length > 0}
        aria-controls={listId}
        aria-activedescendant={active && optionId(activeIndex)}
        autoComplete="off"
        disabled={!isAvailable}
        placeholder={isAvailable ? text.placeholder : text.unavailable}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
          setActiveIndex(0);
          setHasFailed(false);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => setIsOpen(false)}
        className="w-full rounded-md border border-line bg-surface px-3 py-2 placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed"
      />
      <div className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-md bg-surface shadow-lg">
        <p role="status" className={status ? "px-3 py-2 text-sm" : "sr-only"}>
          {status}
        </p>
        <ul id={listId} role="listbox" aria-label={text.label}>
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              // Keeps the focus on the input, so the list stays open.
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => void select(suggestion)}
              className="cursor-pointer px-3 py-2 aria-selected:bg-header"
            >
              {suggestion.name}{" "}
              <span className="text-sm text-ink-muted">
                {suggestion.region}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
