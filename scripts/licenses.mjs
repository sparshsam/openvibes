import { readFileSync as read, writeFileSync as write } from "node:fs";
const packages = [
  "react",
  "react-dom",
  "scheduler",
  "lucide-react",
  "@fontsource-variable/inter",
];
write(
  "public/licenses.txt",
  read("LICENSE", "utf8") +
    packages
      .map(
        (p) => "\n" + p + "\n" + read("node_modules/" + p + "/LICENSE", "utf8"),
      )
      .join(""),
);
