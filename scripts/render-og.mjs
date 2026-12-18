// Renders the social share card (public/og.png) from scripts/assets/og.html
// with a local headless Chrome. Run after changing the name, tagline or photo.
// Set CHROME_PATH if Chrome is not in a standard location.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const WIDTH = 1200;
const HEIGHT = 630;
const root = fileURLToPath(new URL("..", import.meta.url));
const template = path.join(root, "scripts/assets/og.html");
const output = path.join(root, "public/og.png");

const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const chrome = candidates.find((candidate) => existsSync(candidate));
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH.");

const dir = await fs.mkdtemp(path.join(os.tmpdir(), "og-"));
const shot = path.join(dir, "og.png");
try {
  execFileSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--allow-file-access-from-files",
    "--force-device-scale-factor=1",
    `--user-data-dir=${path.join(dir, "profile")}`,
    `--window-size=${WIDTH},${HEIGHT}`,
    "--virtual-time-budget=3000",
    `--screenshot=${shot}`,
    pathToFileURL(template).href,
  ]);
  const image = sharp(shot);
  const { width, height } = await image.metadata();
  if (width !== WIDTH || height !== HEIGHT)
    throw new Error(`Expected ${WIDTH}x${HEIGHT}, got ${width}x${height}`);
  await image.png({ compressionLevel: 9, palette: true }).toFile(output);
  console.log(`Wrote ${path.relative(root, output)}`);
} finally {
  await fs.rm(dir, { recursive: true, force: true });
}
