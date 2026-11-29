import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gradleFile = path.join(root, "android", "app", "build.gradle");
let gradle = await readFile(gradleFile, "utf8");
if (!/versionCode\s+\d+/.test(gradle) || !/versionName\s+"[^"]+"/.test(gradle)) {
  throw new Error("Could not find Android app version settings in app/build.gradle");
}
gradle = gradle.replace(/versionCode\s+\d+/, "versionCode 2");
gradle = gradle.replace(/versionName\s+"[^"]+"/, 'versionName "1.0.0"');
await writeFile(gradleFile, gradle);
console.log("Configured Android version 1.0.0 (version code 2).");
