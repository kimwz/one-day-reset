import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const card = pathToFileURL(resolve(root, "scripts/og-card.html")).href;
const out = resolve(root, "public/og.png");
const chrome = process.env.CHROME_PATH || "/usr/bin/google-chrome";

const result = spawnSync(
  chrome,
  [
    "--headless",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--window-size=1200,630",
    "--virtual-time-budget=4000",
    `--screenshot=${out}`,
    card,
  ],
  { stdio: "inherit" },
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}
console.log(out);
