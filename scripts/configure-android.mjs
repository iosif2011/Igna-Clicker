import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gradleFile = path.join(root, "mobile", "android", "app", "build.gradle");
const rootGradleFile = path.join(root, "mobile", "android", "build.gradle");
const variablesFile = path.join(root, "mobile", "android", "variables.gradle");
const nativePluginFile = path.join(root, "mobile", "native", "SaveFilePlugin.java");
const appJavaDir = path.join(root, "mobile", "android", "app", "src", "main", "java", "com", "igna", "tsourekiclicker");
let gradle = await readFile(gradleFile, "utf8");
let rootGradle = await readFile(rootGradleFile, "utf8");
let variables = await readFile(variablesFile, "utf8");
if (!/versionCode\s+\d+/.test(gradle) || !/versionName\s+"[^"]+"/.test(gradle)) {
  throw new Error("Could not find Android app version settings in app/build.gradle");
}
gradle = gradle.replace(/versionCode\s+\d+/, "versionCode 10");
gradle = gradle.replace(/versionName\s+"[^"]+"/, 'versionName "1.8.0-beta.1"');
if (!/com\.android\.tools\.build:gradle:[\d.]+/.test(rootGradle)) {
  throw new Error("Could not find Android Gradle Plugin version in build.gradle");
}
rootGradle = rootGradle.replace(/com\.android\.tools\.build:gradle:[\d.]+/, "com.android.tools.build:gradle:8.10.1");
for (const [key, value] of [["compileSdkVersion", 36], ["targetSdkVersion", 36]]) {
  const expression = new RegExp(`(${key}\\s*=\\s*)\\d+`);
  if (!expression.test(variables)) throw new Error(`Could not find ${key} in variables.gradle`);
  variables = variables.replace(expression, `$1${value}`);
}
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
await writeFile(rootGradleFile, rootGradle);
await writeFile(variablesFile, variables);
await mkdir(appJavaDir, { recursive: true });
await copyFile(nativePluginFile, path.join(appJavaDir, "SaveFilePlugin.java"));
await writeFile(path.join(appJavaDir, "MainActivity.java"), `package com.igna.tsourekiclicker;\n\nimport android.os.Bundle;\nimport com.getcapacitor.BridgeActivity;\n\npublic class MainActivity extends BridgeActivity {\n    @Override\n    public void onCreate(Bundle savedInstanceState) {\n        registerPlugin(SaveFilePlugin.class);\n        super.onCreate(savedInstanceState);\n    }\n}\n`);
console.log("Configured signed Android 1.8.0-beta.1 (version code 10, API 36), save-file picker, and launcher icons.");
