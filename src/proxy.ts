import { type NextRequest, NextResponse } from "next/server";

function buildContentSecurityPolicy(nonce: string): string {
  const isDevelopment = process.env.NODE_ENV === "development";

  // Google domains follow the Maps JavaScript API guidance for a strict policy.
  const directives = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      // Lets our own scripts load the Google Maps script.
      "'strict-dynamic'",
      "blob:",
      // React only needs eval for its development error overlay.
      ...(isDevelopment ? ["'unsafe-eval'"] : []),
    ],
    // Google Maps and the rating stars rely on inline styles.
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "font-src": ["'self'", "https://fonts.gstatic.com"],
    // Place photos come from hosts chosen by the provider.
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "connect-src": [
      "'self'",
      "data:",
      "blob:",
      "https://*.googleapis.com",
      "https://*.google.com",
      "https://*.gstatic.com",
    ],
    "frame-src": ["https://*.google.com"],
    "worker-src": ["blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

export function proxy(request: NextRequest): NextResponse {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = buildContentSecurityPolicy(nonce);

  // Next.js reads the nonce from the request and adds it to its own scripts.
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|samples|icon.svg).*)"],
};
