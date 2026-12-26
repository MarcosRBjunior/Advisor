import "server-only";

type LogLevel = "info" | "warn" | "error";

/** Callers must not pass keys, coordinates or search text. */
export function log(
  level: LogLevel,
  event: string,
  fields: Record<string, unknown>,
): void {
  const entry = { level, event, time: new Date().toISOString(), ...fields };
  console[level](JSON.stringify(entry));
}
