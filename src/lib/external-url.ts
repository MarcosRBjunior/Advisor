/** Returns the URL only when it is safe to use as a link target. */
export function toExternalUrl(value: string | null): string | null {
  if (!value) return null;

  try {
    const { protocol, href } = new URL(value);
    return protocol === "https:" || protocol === "http:" ? href : null;
  } catch {
    return null;
  }
}
