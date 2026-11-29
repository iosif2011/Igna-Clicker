import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const webDir = path.join(root, "www");
await mkdir(webDir, { recursive: true });
for (const file of ["index.html", "game.js", "style.css", "manifest.webmanifest", "pwa.js", "service-worker.js"]) {
  await cp(path.join(root, file), path.join(webDir, file));
}
await cp(path.join(root, "assets"), path.join(webDir, "assets"), { recursive: true });
console.log("Copied the game and its artwork into www/ for the Android app.");
