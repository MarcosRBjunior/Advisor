import { expect, it } from "vitest";

import { toExternalUrl } from "./external-url";

it.each([
  ["https://example.com/menu", "https://example.com/menu"],
  ["http://example.com/", "http://example.com/"],
  ["javascript:alert(1)", null],
  [" JavaScript:alert(1)", null],
  ["data:text/html,<b>x</b>", null],
  ["example.com", null],
  ["", null],
  [null, null],
])("converts %j to %j", (value, expected) => {
  expect(toExternalUrl(value)).toBe(expected);
});
