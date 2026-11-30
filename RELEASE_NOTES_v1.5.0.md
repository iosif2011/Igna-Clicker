# Igna Tsoureki Clicker 1.5.0

This update expands the game with a new Workshop, more spells, a richer Market, and an updated guide. It also tunes progression and improves saving and layouts across platforms.

## New gameplay

- Added the IgnaCraft Workshop, a separate garden-like page with new craftable and tradeable items, permanent relic recipes, its own market, and achievements.
- Added four spells and tuned their boosts and duration to make progression take longer. Timed spell effects replace one another instead of stacking.
- Added reusable, lore-inspired codes in Settings, including silly, powerful, and developer-style effects.
- Increased the Xisia exchange cost to 100,000 tsoureki.
- Raised producer prices by 18% for each additional copy to slow rapid production growth.
- Fixed spell and production interactions that could multiply effects unexpectedly and make progress jump too quickly.

## Market, guide, and settings

- Added per-item possible price ranges and a three-day price history chart with zoom controls.
- Fixed the market chart toggle so opening one item's chart does not open another item's chart.
- Moved the complete game guide into Settings and added a direct link to the Igna Wiki.
- Expanded the guide with the new Workshop, spells, market, codes, progression, and save information.

## Saving and device support

- Improved save handling for browser, Windows desktop, and Android/mobile builds.
- Improved narrow-screen layouts and touch-friendly controls across the game and market.
- Added Workshop artwork to offline caching.
- Added a Windows portable executable alongside the installer and Android APK.

## Downloads

- **Windows Setup** installs or updates the game for the current Windows user and keeps that user's local save.
- **Windows Portable** runs without installing; keep the executable and its user data together and make regular save exports.
- **Android APK:** If Android says the update conflicts with an older version, first export your save from Settings, then uninstall the older app, install this APK, and import your save. Uninstalling deletes the app's local save, so do not skip the export and verify the backup file before uninstalling. Android will allow in-place updates only when the signing certificate matches; this release uses the persistent 1.5.0 signing key.
- The guide now has a **Back to game** button. The Android launcher icon is generated from `html/assets/app-icon.ico`, and packaged web assets and offline images refresh on update.
- Save exports are the safest way to move progress between devices or app variants. Keep a backup before reinstalling or switching devices.
