import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
const all = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== "_headers")
  .map((f) => (f.parentPath + "/" + f.name).slice(4));
const optional = all.filter((f) => f.startsWith("/assets/scenes-"));
const files = all.filter((f) => !optional.includes(f));
const hash = createHash("sha256").update(read("scripts/sw.js"));
let size = 0,
  extra = 0;
for (const f of optional) {
  const b = read("dist" + f);
  hash.update(f).update(b);
  extra += gzipSync(b).length;
}
console.log("Optional world pack gzip bytes", extra);
if (!extra || extra > 30000)
  throw Error("World pack missing or exceeds budget");
for (const f of files) {
  const b = read("dist" + f);
  hash.update(f).update(b);
  size += gzipSync(b).length;
}
console.log("Compressed shell bytes excluding SW", size);
if (size > 180000 || !files.some((f) => f.includes("worklet")))
  throw Error("Shell budget or worklet missing");
write(
  "dist/sw.js",
  'const version="openvibes-' +
    hash.digest("hex").slice(0, 16) +
    '",files=' +
    JSON.stringify(files) +
    ",optional=" +
    JSON.stringify(optional) +
    ";\n" +
    read("scripts/sw.js"),
);
