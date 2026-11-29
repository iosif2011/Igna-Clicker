import { readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gradleFile = path.join(root, "android", "app", "build.gradle");
const adaptiveIcons = path.join(root, "android", "app", "src", "main", "res", "mipmap-anydpi-v26");
let gradle = await readFile(gradleFile, "utf8");
if (!/versionCode\s+\d+/.test(gradle) || !/versionName\s+"[^"]+"/.test(gradle)) {
  throw new Error("Could not find Android app version settings in app/build.gradle");
}
gradle = gradle.replace(/versionCode\s+\d+/, "versionCode 3");
gradle = gradle.replace(/versionName\s+"[^"]+"/, 'versionName "1.0.0"');
await writeFile(gradleFile, gradle);
// Capacitor's default adaptive icon overrides generated density icons on Android 8+.
// Remove it so Android uses the custom tsoureki mipmap launcher images instead.
for (const file of ["ic_launcher.xml", "ic_launcher_round.xml"]) {
  await rm(path.join(adaptiveIcons, file), { force: true });
}
console.log("Configured Android 1.0.0 (version code 3) and selected the custom tsoureki launcher icons.");
