import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "html", "assets");
const bread = (await readFile(path.join(assets, "clicker", "tsoureki.png"))).toString("base64");
const ico = await readFile(path.join(assets, "app-icon.ico"));
if (ico.readUInt16LE(0) !== 0 || ico.readUInt16LE(2) !== 1) throw new Error("app-icon.ico is not a valid icon file");
const icoEntries = ico.readUInt16LE(4);
let iconFrame;
let largest = 0;
for (let i = 0; i < icoEntries; i++) {
  const entry = 6 + i * 16;
  const size = ico.readUInt32LE(entry + 8);
  const offset = ico.readUInt32LE(entry + 12);
  const width = ico[entry] || 256;
  if (width > largest && ico.subarray(offset, offset + 8).toString("hex") === "89504e470d0a1a0a") {
    largest = width;
    iconFrame = ico.subarray(offset, offset + size);
  }
}
if (!iconFrame || largest < 128) throw new Error("app-icon.ico must contain a PNG icon of at least 128px");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bakery" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#17334a"/><stop offset=".52" stop-color="#18303b"/><stop offset="1" stop-color="#402017"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#e5a744" stop-opacity=".30"/><stop offset="1" stop-color="#e5a744" stop-opacity="0"/></radialGradient>
    <linearGradient id="frame" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe19a"/><stop offset=".45" stop-color="#d79735"/><stop offset="1" stop-color="#825022"/></linearGradient>
    <filter id="shadow" x="-.2" y="-.2" width="1.4" height="1.5"><feGaussianBlur in="SourceAlpha" stdDeviation="20"/><feOffset dy="24"/><feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="1024" height="1024" fill="url(#bakery)"/>
  <circle cx="512" cy="500" r="480" fill="url(#glow)"/>
  <circle cx="512" cy="512" r="463" fill="none" stroke="url(#frame)" stroke-width="18"/>
  <circle cx="512" cy="512" r="439" fill="none" stroke="#f6d68e" stroke-opacity=".34" stroke-width="3"/>
  <g fill="#ffe7a8" opacity=".9"><circle cx="227" cy="250" r="9"/><circle cx="788" cy="254" r="7"/><circle cx="183" cy="626" r="6"/><circle cx="837" cy="641" r="9"/><path d="M300 162v30m-15-15h30M740 776v28m-14-14h28" stroke="#ffe7a8" stroke-width="5"/></g>
  <image x="62" y="96" width="900" height="900" preserveAspectRatio="xMidYMid meet" href="data:image/png;base64,${bread}" filter="url(#shadow)"/>
</svg>`;

async function render(size) {
  return new Resvg(svg, { fitTo: { mode: "width", value: size } }).render().asPng();
}

const full = await render(1024);
await writeFile(path.join(assets, "icon-only.png"), await sharp(iconFrame).resize(1024, 1024, { fit: "contain" }).png().toBuffer());
await writeFile(path.join(assets, "app-icon-512.png"), await render(512));
await writeFile(path.join(assets, "app-icon-192.png"), await render(192));
console.log(`Generated Android icon source from the ${largest}px image in app-icon.ico.`);
