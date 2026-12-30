import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
const packages = [
  "react",
  "react-dom",
  "scheduler",
  "lucide-react",
  "@fontsource-variable/inter",
];
write(
  "dist/licenses.txt",
  read("LICENSE", "utf8") +
    packages
      .map(
        (p) => "\n" + p + "\n" + read("node_modules/" + p + "/LICENSE", "utf8"),
      )
      .join(""),
);
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== "_headers")
  .map((f) => (f.parentPath + "/" + f.name).slice(4));
const hash = createHash("sha256").update(read("scripts/sw.js"));
let size = 0;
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
    ";\n" +
    read("scripts/sw.js"),
);
