import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = await readFile(path.join(root, "app", "icon.svg"));
const sourceText = source.toString("utf8");
const maskableSource = Buffer.from(
  sourceText.replace(
    '<rect width="64" height="64" rx="17" fill="url(#tile)"/>',
    '<rect width="64" height="64" fill="url(#tile)"/>',
  ),
);

async function render(svg, size, destination) {
  await sharp(svg)
    .resize(size, size, { fit: "contain" })
    .png({ compressionLevel: 9, palette: false })
    .toFile(path.join(root, destination));
}

await Promise.all([
  render(source, 180, path.join("app", "apple-icon.png")),
  render(source, 192, path.join("public", "icon-192.png")),
  render(source, 512, path.join("public", "icon-512.png")),
  render(maskableSource, 192, path.join("public", "icon-maskable-192.png")),
  render(maskableSource, 512, path.join("public", "icon-maskable-512.png")),
]);

const faviconSizes = [16, 32, 48];
const faviconImages = await Promise.all(
  faviconSizes.map((size) =>
    sharp(source).resize(size, size).png({ compressionLevel: 9 }).toBuffer(),
  ),
);

const header = Buffer.alloc(6 + faviconImages.length * 16);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(faviconImages.length, 4);

let offset = header.length;
faviconImages.forEach((image, index) => {
  const entry = 6 + index * 16;
  const size = faviconSizes[index];
  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt8(0, entry + 2);
  header.writeUInt8(0, entry + 3);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(image.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});

await writeFile(
  path.join(root, "app", "favicon.ico"),
  Buffer.concat([header, ...faviconImages]),
);

console.log("VELTRIX brand assets generated from app/icon.svg");
