import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
const all = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter(
    (f) =>
      f.isFile() && f.name !== "_headers" && f.name !== "social-preview.png",
  )
  .map((f) => (f.parentPath + "/" + f.name).slice(4));
// Optional assets are cached on demand rather than precached with the shell:
// the procedural world pack (budgeted) and the generated legal notices file
// (large third-party/GPL text, cached when first opened or retained offline via
// the keep-scenes action).
const optional = all.filter(
  (f) => f.startsWith("/assets/scenes-") || f === "/licenses.txt",
);
const files = all.filter((f) => !optional.includes(f));
const version = JSON.parse(read("package.json", "utf8")).version;
const font = all.find((f) => f.includes("/inter-") && f.endsWith(".woff2"));
if (font) {
  const html = read("dist/index.html", "utf8");
  if (!html.includes('as="font"'))
    write(
      "dist/index.html",
      html.replace(
        "</head>",
        `<link rel="preload" href="${font}" as="font" type="font/woff2" crossorigin /></head>`,
      ),
    );
}
const hash = createHash("sha256").update(read("scripts/sw.js"));
let size = 0,
  extra = 0;
for (const f of optional) {
  const b = read("dist" + f);
  hash.update(f).update(b);
  if (f.startsWith("/assets/scenes-")) extra += gzipSync(b).length;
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
  'const version="openvibes-v' +
    version +
    "-" +
    hash.digest("hex").slice(0, 16) +
    '",files=' +
    JSON.stringify(files) +
    ",optional=" +
    JSON.stringify(optional) +
    ";\n" +
    read("scripts/sw.js"),
);
