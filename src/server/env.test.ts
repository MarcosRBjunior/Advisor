import { describe, expect, it } from "vitest";

import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("uses sample data when no provider is set", () => {
    expect(parseEnv({}).PLACES_PROVIDER).toBe("fixture");
  });

  it("treats a blank key as missing", () => {
    expect(parseEnv({ RAPIDAPI_KEY: " " }).RAPIDAPI_KEY).toBeUndefined();
  });

  it("rejects an unknown provider", () => {
    expect(() => parseEnv({ PLACES_PROVIDER: "other" })).toThrow(
      /PLACES_PROVIDER/,
    );
  });

  it.each([undefined, "", " "])(
    "requires a key for the rapidapi provider (%j)",
    (key) => {
      expect(() =>
        parseEnv({ PLACES_PROVIDER: "rapidapi", RAPIDAPI_KEY: key }),
      ).toThrow(/RAPIDAPI_KEY/);
    },
  );

  it("accepts the rapidapi provider with a key", () => {
    expect(
      parseEnv({ PLACES_PROVIDER: "rapidapi", RAPIDAPI_KEY: "test-key" }),
    ).toEqual({ PLACES_PROVIDER: "rapidapi", RAPIDAPI_KEY: "test-key" });
  });

  it("does not leak the key in the error message", () => {
    expect(() =>
      parseEnv({ PLACES_PROVIDER: "other", RAPIDAPI_KEY: "secret-value" }),
    ).toThrow(expect.not.stringContaining("secret-value"));
  });
});
