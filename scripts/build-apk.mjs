import { access, copyFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const local = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
const sdk = process.env.ANDROID_SDK_ROOT || path.join(local, "Android", "Sdk");
const jdk = process.env.JAVA_HOME || path.join(local, "CodexBuildTools", "jdk21");
const env = {
  ...process.env,
  JAVA_HOME: jdk,
  ANDROID_HOME: sdk,
  ANDROID_SDK_ROOT: sdk,
  PATH: `${path.join(jdk, "bin")};${path.join(sdk, "platform-tools")};${process.env.PATH || ""}`
};

function run(command, args, cwd = root, allowFailure = false) {
  const result = spawnSync(command, args, { cwd, env, stdio: "inherit", shell: process.platform === "win32" });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    if (allowFailure) return false;
    process.exit(result.status ?? 1);
  }
  return true;
}

run("node", ["scripts/generate-icons.mjs"]);
run("node", ["scripts/prepare-web.mjs"]);
try { await access(path.join(root, "mobile", "android", "gradlew.bat")); }
catch { run("npx", ["cap", "add", "android"]); }
run("npx", ["cap", "sync", "android"]);
run("npx", ["capacitor-assets", "generate", "--android", "--androidProject", "mobile/android", "--assetPath", "html/assets", "--iconBackgroundColor", "#18303b"]);
run("node", ["scripts/configure-android.mjs"]);
const gradleCommand = process.platform === "win32" ? "gradlew.bat" : "./gradlew";
let androidBuilt = false;
for (let attempt = 1; attempt <= 4; attempt++) {
  androidBuilt = run(gradleCommand, ["assembleRelease"], path.join(root, "mobile", "android"), true);
  if (androidBuilt) break;
  if (attempt < 4) {
    console.warn(`Android Gradle build failed on attempt ${attempt}; retrying after a short pause.`);
    await new Promise(resolve => setTimeout(resolve, 20000));
  }
}
if (!androidBuilt) process.exit(1);

const output = path.join(root, "mobile", "dist");
await mkdir(output, { recursive: true });
const apk = path.join(output, "Igna-Tsoureki-Clicker-1.8.0-beta.1-Android.apk");
await copyFile(path.join(root, "mobile", "android", "app", "build", "outputs", "apk", "release", "app-release.apk"), apk);
console.log(`APK ready: ${apk}`);
