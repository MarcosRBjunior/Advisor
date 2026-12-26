import { expect, test } from "@playwright/test";

test("protects the page with security headers", async ({ request }) => {
  const first = (await request.get("/")).headers();
  const second = (await request.get("/")).headers();
  const policy = first["content-security-policy"] ?? "";

  expect(policy).toContain("'strict-dynamic'");
  expect(policy).toContain("frame-ancestors 'none'");
  expect(policy).not.toContain("'unsafe-eval'");
  expect(policy).not.toBe(second["content-security-policy"]);
  expect(first).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "geolocation=(self), camera=(), microphone=()",
  });
  expect(first).not.toHaveProperty("x-powered-by");
});

test("also protects API responses", async ({ request }) => {
  const headers = (await request.get("/api/places")).headers();

  expect(headers["x-content-type-options"]).toBe("nosniff");
});
