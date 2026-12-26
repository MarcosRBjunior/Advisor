import { expect, it } from "vitest";

import { messages } from "./messages";

it.each([
  [0, "0 avaliações"],
  [1, "1 avaliação"],
  [2, "2 avaliações"],
  [1284, "1.284 avaliações"],
  [1_000_000, "1.000.000 avaliações"],
])("formats %d reviews", (value, expected) => {
  expect(messages.place.reviews(value)).toBe(expected);
});
