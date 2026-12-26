export interface Weather {
  temperatureC: number;
  description: string;
  /** OpenWeather icon code, such as "01d". */
  iconCode: string;
  /** ISO 8601. */
  observedAt: string;
  /** Credit required by the source, or `null` for sample data. */
  attribution: { label: string; url: string } | null;
}
