import { FallbackImage } from "@/components/ui/FallbackImage";
import { Rating } from "@/components/ui/Rating";
import { toExternalUrl } from "@/lib/external-url";
import { messages } from "@/lib/messages";

import { useScrollIntoView } from "../hooks/useScrollIntoView";
import type { Place } from "../types";

interface PlaceCardProps {
  place: Place;
  isSelected?: boolean;
}

export function PlaceCard({ place, isSelected = false }: PlaceCardProps) {
  const ref = useScrollIntoView<HTMLElement>(isSelected);
  const text = messages.place;
  const links = [
    { label: text.tripadvisor, href: toExternalUrl(place.tripadvisorUrl) },
    { label: text.website, href: toExternalUrl(place.websiteUrl) },
  ].filter((link) => link.href !== null);

  return (
    <article
      ref={ref}
      aria-current={isSelected}
      className="overflow-hidden rounded-lg border border-line bg-surface aria-[current=true]:border-accent aria-[current=true]:ring-2 aria-[current=true]:ring-accent"
    >
      <FallbackImage
        src={place.imageUrl}
        alt={text.photo(place.name)}
        sizes="(min-width: 48rem) 24rem, 100vw"
        className="h-40"
      />
      <div className="flex flex-col gap-2 p-4">
        <h3 className="font-semibold break-words">{place.name}</h3>
        <div className="flex items-center justify-between gap-2 text-sm">
          <Rating value={place.rating} />
          {place.reviewCount !== null && (
            <span className="text-ink-muted">
              {text.reviews(place.reviewCount)}
            </span>
          )}
        </div>
        <Detail icon="📍" label={text.address} value={place.address} />
        <Detail icon="📞" label={text.phone} value={place.phone} />
      </div>
      {links.length > 0 && (
        <div className="flex justify-between border-t border-line px-4 py-3 text-sm">
          {links.map(({ label, href }) => (
            <a
              key={label}
              href={href ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {label}{" "}
              <span className="sr-only">{text.opensInNewTab(place.name)}</span>
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

interface DetailProps {
  icon: string;
  label: string;
  value: string | null;
}

function Detail({ icon, label, value }: DetailProps) {
  if (!value) return null;

  return (
    <p className="flex justify-between gap-4 text-sm text-ink-muted">
      <span aria-hidden="true">{icon}</span>
      <span className="text-right">
        <span className="sr-only">{label} </span>
        {value}
      </span>
    </p>
  );
}
