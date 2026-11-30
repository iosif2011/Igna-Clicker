import { readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gradleFile = path.join(root, "mobile", "android", "app", "build.gradle");
const adaptiveIcons = path.join(root, "mobile", "android", "app", "src", "main", "res", "mipmap-anydpi-v26");
let gradle = await readFile(gradleFile, "utf8");
if (!/versionCode\s+\d+/.test(gradle) || !/versionName\s+"[^"]+"/.test(gradle)) {
  throw new Error("Could not find Android app version settings in app/build.gradle");
}
gradle = gradle.replace(/versionCode\s+\d+/, "versionCode 5");
gradle = gradle.replace(/versionName\s+"[^"]+"/, 'versionName "1.5.0"');
if (process.env.ANDROID_KEYSTORE_PATH && process.env.ANDROID_KEY_ALIAS && process.env.ANDROID_KEYSTORE_PASSWORD && process.env.ANDROID_KEY_PASSWORD) {
  if (!/signingConfigs\s*\{/.test(gradle)) {
    gradle = gradle.replace(/android\s*\{/, `android {\n    signingConfigs {\n        release {\n            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))\n            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")\n            keyAlias System.getenv("ANDROID_KEY_ALIAS")\n            keyPassword System.getenv("ANDROID_KEY_PASSWORD")\n        }\n    }`);
  }
  if (!/signingConfig\s+signingConfigs\.release/.test(gradle)) {
    gradle = gradle.replace(/release\s*\{\s*\n\s*minifyEnabled/, 'release {\n            signingConfig signingConfigs.release\n            minifyEnabled');
  }
  if (!/signingConfig\s+signingConfigs\.release/.test(gradle)) throw new Error("Could not attach the release signing configuration");
} else {
  throw new Error("Release signing is required. Set ANDROID_KEYSTORE_PATH, ANDROID_KEY_ALIAS, ANDROID_KEYSTORE_PASSWORD, and ANDROID_KEY_PASSWORD.");
}
await writeFile(gradleFile, gradle);
// Capacitor's default adaptive icon overrides generated density icons on Android 8+.
// Remove it so Android uses the custom tsoureki mipmap launcher images instead.
for (const file of ["ic_launcher.xml", "ic_launcher_round.xml"]) {
  await rm(path.join(adaptiveIcons, file), { force: true });
}
console.log("Configured signed Android 1.5.0 (version code 5) and selected the custom tsoureki launcher icons.");
