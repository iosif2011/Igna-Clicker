# Igna's Tsoureki Clicker

A static, sprite-led clicker game based on the user's Ιγνά Wiki. Open `index.html` to play locally, or publish this folder with GitHub Pages. Progress saves in the current browser. **Export save** downloads a JSON file; **Import save** loads one after confirmation.

## Game pages

- **Bakery:** click the tsoureki, collect occasional golden-tsoureki buffs, and buy quick producers from the compact side store. Each purchased upgrade adds its sprite to the orbit around the loaf; bought icons stay there with their save.
- **Buildings:** fourteen producers with Buy 1, 10, 100, and Max controls.
- **Upgrades:** click power, building thresholds, synergies, and research.
- **Garden:** unlock at ten ovens, plant ten wiki-inspired crops, harvest production bonuses and Xisia, and expand the plots.
- **Market:** trade wiki ingredients with changing prices and exchange tsoureki for Xisia.
- **Spellbook:** spend Xisia on timed boosts, garden help, or instant loaves.
- **Achievements:** more than 160 milestones for baking, clicking, producers, upgrades, the garden, trading, spells, and ascension. Progress carries across runs where it makes sense.
- **Igna Land:** ascend after baking at least 1 billion tsoureki in one run. Ascending resets current-run loaves, producers, ordinary upgrades, garden, and Xisia; achievements, all-time baking, clicks, Legends, and Igna Land upgrades remain. The page shows the reward formula, reset details, and a compact constellation map. Each Legend adds 5% automatic production (10% with Legendary Lineage).
- **Music:** optional local background tracks play in sequence. The first-run prompt recommends music off; the low default music volume is adjustable in Settings.
- **Stats, Settings:** run statistics, number display, motion, sound and optional music volume/toggles, save import/export, and local reset. All ten pages are available from the always-visible tab bar.

Hover over a control or item for about two seconds to see a contextual explanation; keyboard focus reveals help after a short pause. Each page also has an **Explain this page** button for a longer guide. The tsoureki has no hover popup; its idle float continues smoothly while the button animates on clicks and purchases. Soft synthesized click and purchase notes, subtle UI/achievement sounds, and the sound toggle/volume controls are in Settings. The sound attribution and reuse note is in [assets/sounds/README.md](assets/sounds/README.md).

The game uses the downloaded wiki items and the character cutouts in `assets/characters/`. The original wiki downloads remain in `assets/wiki/`; see [the asset notes](assets/wiki/README.md) for sources and limitations. The egg is reserved and is not used. The clicker and buttons animate by scaling their existing sprites; click particles reuse the tsoureki sprite. Buttons and panels use sprites from Kenney's [UI Pack - Adventure](https://kenney.nl/assets/ui-pack-adventure), with the original pack and its CC0 license in `assets/ui/kenney-adventure/`.

Headings and the large tsoureki counter use the locally bundled **Pusab** face associated with Geometry Dash's in-game UI. Small labels, descriptions, and store text use Arial for readability. See [the UI asset notes](assets/ui/README.md) for creator/source details.

## Artwork

| File | Recommended dimensions | Use |
| --- | ---: | --- |
| `assets/background/game.png` | 1920×1080 | Full-screen background |
| `assets/clicker/tsoureki.png` | 512×512 | Click target, currency mark, particles, event |
| `assets/ui/kenney-adventure/button_brown.png` | Original pack sprite | UI buttons |
| `assets/ui/kenney-adventure/panel_brown_dark_corners_a.png` | Original pack sprite | Page frame |
| `assets/ui/fonts/Pusab.woff` | Pusab by Ryoichi Tsunekawa / Flat-it | Interface type |
| `assets/characters/*.png` | Current transparent cutouts | Wiki character producers |
| `assets/wiki/*.png` | Original downloaded dimensions | Wiki item sprites, thumbnails, and retained originals |

No separate pressed-state artwork or CSS-drawn UI panels are used. To change an existing sprite, replace its same-path file with artwork that suits that slot. If you add art, PNG with transparency works best for foreground sprites.

## Save behavior

Automatic local browser storage is enabled, with up to eight hours of offline production when the page is reopened (up to 24 hours after unlocking Timeless Bakery in Igna Land). Export/import moves the save between browsers or devices. Deleting browser data also deletes the local save, so export a backup when needed.
