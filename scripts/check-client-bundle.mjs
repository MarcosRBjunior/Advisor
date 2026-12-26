// Fails when a private key, or the server code that uses it, reaches the browser.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const CLIENT_DIRECTORY = ".next/static";
const PRIVATE_VARIABLES = ["RAPIDAPI_KEY", "OPENWEATHER_API_KEY"];
const MIN_SECRET_LENGTH = 8;

const secrets = PRIVATE_VARIABLES.map((name) => process.env[name] ?? "");
if (secrets.some((secret) => secret.length < MIN_SECRET_LENGTH)) {
  console.error(
    `Build and check with a value in: ${PRIVATE_VARIABLES.join(", ")}`,
  );
  process.exit(1);
}

const forbidden = [
  ...PRIVATE_VARIABLES,
  ...secrets,
  "api.openweathermap.org",
  "p.rapidapi.com",
];

const entries = await readdir(CLIENT_DIRECTORY, {
  recursive: true,
  withFileTypes: true,
});
const files = entries
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name));

const leaks = [];
for (const file of files) {
  const content = await readFile(file, "utf8");
  if (forbidden.some((text) => content.includes(text))) leaks.push(file);
}

if (files.length === 0 || leaks.length > 0) {
  // The matched text is not printed because it may be a real key.
  console.error("Private data found, or nothing to check:", leaks);
  process.exit(1);
}

console.log(`No private data in ${files.length} client files.`);
