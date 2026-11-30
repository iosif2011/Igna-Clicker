# Igna Tsoureki Clicker 1.6.0

This release adds casino mini-games and expands Igna Land while carrying forward the game, guide, saving, market, and cross-platform fixes from the full 1.5.0 development cycle.

## New in 1.6.0

- Added the Tsoureki Casino with coin toss, high-or-low dice, and three-symbol slots. Wagers use only the current save's tsoureki, have no cash value, and do not count as baked tsoureki or ascension progress.
- Added 3 casino achievements and 6 permanent Igna Land upgrades for clicks, production, casino odds and payouts, loss refunds, and Garden bonuses.
- Added casino rules, odds, upgrade details, and help text to the in-game guide.
- Increased the achievement list to 173 entries.
- Updated the Android target to API 36, required for new Google Play submissions and updates from August 31, 2026.
- Builds a signed Android APK for direct installation and sharing.
- Includes the owner-requested Base64 signing-key text file as a public release asset; it does not contain the keystore password.
- Kept the Android application ID and raised Android versionCode to 8. Before publishing, the release workflow checks that its APK certificate matches the supplied previous APK; it stops if the keys differ.
- Includes the Windows setup installer and portable app in the release.

## Earlier 1.5.0 development-cycle fixes included here

- Added the Garden page, new crops, garden achievements, Xisia rewards, and the IgnaCraft Market and Workshop with craftable permanent relics.
- Expanded the spellbook, upgrades, secret codes, and Igna Land. Secret codes can be reused; the full list and game instructions are in the guide.
- Added per-item market price history with a three-day view, zoom controls, and visible possible price ranges.
- Moved the game guide and Igna Wiki links into Settings, and added an in-guide exit/back button.
- Fixed the issue where opening one market chart could open another chart as well.
- Improved mobile sizing and navigation, and strengthened local save recovery across browser, Android, and Windows builds.
- Updated the Tsoureki-to-Xisia exchange cost to 100,000 tsoureki.
- Used the supplied app artwork for the Windows icon and Android launcher icon.

## Google Play note

Google Play's current policies prohibit simulated casino content, including virtual slot machines. This release keeps the Casino on every platform and is intended for direct APK installation and sharing; it is not eligible for Google Play distribution under that policy.

Install the published APK over the existing app to keep its save. The release workflow will not publish if its signing key does not match. If Android reports a signature conflict for any APK, do not uninstall before exporting the save from Settings; you can import it after installing the replacement APK.
