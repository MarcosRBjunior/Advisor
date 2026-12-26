import { afterAll, afterEach, beforeAll } from "vitest";

import { network } from "./network";

// Any request without an explicit handler fails, so tests never reach real services.
beforeAll(() => network.listen({ onUnhandledFrame: "error" }));
afterEach(() => network.resetHandlers());
afterAll(() => network.close());
