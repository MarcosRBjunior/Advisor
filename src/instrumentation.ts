export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getEnv } = await import("@/server/env");
    // Fail at startup instead of on the first request.
    getEnv();
  }
}
