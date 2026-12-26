const MAX_RATING = 5;
const STARS = "★".repeat(MAX_RATING);

const ratingFormat = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 1,
});

interface RatingProps {
  value: number | null;
}

export function Rating({ value }: RatingProps) {
  if (value === null) {
    return <span className="text-sm text-ink-muted">Sem nota</span>;
  }

  const fill = Math.min(Math.max(value / MAX_RATING, 0), 1) * 100;

  return (
    <span
      role="img"
      aria-label={`Nota ${ratingFormat.format(value)} de ${MAX_RATING}`}
      className="relative inline-block leading-none whitespace-nowrap text-star-empty"
    >
      <span aria-hidden="true">{STARS}</span>
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 overflow-hidden text-star"
        style={{ width: `${fill}%` }}
      >
        {STARS}
      </span>
    </span>
  );
}
