import { Select, type SelectOption } from "@/components/ui/Select";
import { messages } from "@/lib/messages";

import { MIN_RATING_OPTIONS, type MinRating } from "../filter-places";
import { PLACE_CATEGORIES, type PlaceCategory } from "../types";

const ANY_RATING = "any";

const categoryOptions = PLACE_CATEGORIES.map((category) => ({
  value: category,
  label: messages.category[category],
}));

const ratingOptions: SelectOption<string>[] = [
  { value: ANY_RATING, label: messages.filters.anyRating },
  ...MIN_RATING_OPTIONS.map((rating) => ({
    value: String(rating),
    label: messages.filters.minRating(rating),
  })),
];

interface PlaceFiltersProps {
  category: PlaceCategory;
  minRating: MinRating;
  onCategoryChange: (category: PlaceCategory) => void;
  onMinRatingChange: (minRating: MinRating) => void;
}

export function PlaceFilters({
  category,
  minRating,
  onCategoryChange,
  onMinRatingChange,
}: PlaceFiltersProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Select
        label={messages.filters.category}
        value={category}
        options={categoryOptions}
        onChange={onCategoryChange}
      />
      <Select
        label={messages.filters.rating}
        value={minRating === null ? ANY_RATING : String(minRating)}
        options={ratingOptions}
        onChange={(value) =>
          onMinRatingChange(value === ANY_RATING ? null : Number(value))
        }
      />
    </div>
  );
}
