import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = path.join(root, "html");
const webDir = path.join(root, "mobile", "www");
await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });
for (const file of ["index.html", "game.js", "style.css", "manifest.webmanifest", "pwa.js", "service-worker.js", "GAME-GUIDE.html"]) {
  await cp(path.join(sourceDir, file), path.join(webDir, file));
}
await cp(path.join(sourceDir, "assets"), path.join(webDir, "assets"), { recursive: true });
console.log("Copied html/ into mobile/www/ for the Android app.");
