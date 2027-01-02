import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

function block(css: string, selector: string, index = 0): string {
  let from = -1;
  for (let i = 0; i <= index; i++) {
    from = css.indexOf(selector, from + 1);
    assert.ok(from >= 0, `missing block "${selector}" (#${i + 1})`);
  }
  const open = css.indexOf("{", from);
  assert.ok(open >= 0, `missing opening brace for "${selector}"`);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`unbalanced block "${selector}"`);
}

function media(css: string, prelude: string): string {
  const at = css.indexOf(`@media ${prelude} {`);
  assert.ok(at >= 0, `missing @media ${prelude}`);
  const open = css.indexOf("{", at);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`unbalanced @media ${prelude}`);
}

const tokensCss = stripComments(read("src/tokens.css"));
const styleCss = stripComments(read("src/style.css"));
const allCss = `${tokensCss}\n${styleCss}`;

function tokenValue(name: string): string {
  const match = tokensCss.match(new RegExp(`${name}:\\s*([^;]+);`));
  assert.ok(match, `token ${name} is not declared in src/tokens.css`);
  return match[1].replace(/\s+/g, " ").trim();
}

function luminance(hex: string): number {
  let value = hex.replace("#", "");
  if (value.length === 3)
    value = value
      .split("")
      .map((c) => c + c)
      .join("");
  const channels = [0, 2, 4].map(
    (i) => parseInt(value.slice(i, i + 2), 16) / 255,
  );
  const linear = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

type Palette = Record<
  "--bg" | "--ink" | "--muted" | "--line" | "--mint" | "--accent",
  string
>;

const dark: Palette = {
  "--bg": "#000",
  "--ink": "#f6faf9",
  "--muted": "#abb4b4",
  "--line": "#5f6a68",
  "--mint": "#b6f6dc",
  "--accent": "#099019",
};
const light: Palette = {
  "--bg": "#f8faf7",
  "--ink": "#10261f",
  "--muted": "#455e55",
  "--line": "#7d9389",
  "--mint": "#155a46",
  "--accent": "#066a12",
};
const dim: Palette = {
  "--bg": "black",
  "--ink": "#bcc9c4",
  "--muted": "#92a49e",
  "--line": "#5f6a68",
  "--mint": "#8ab6a5",
  "--accent": "#099019",
};
const contrastPalettes: [string, string, Palette, string][] = [
  [
    "high-contrast dark",
    "#root > div",
    {
      "--bg": "#000",
      "--ink": "#fff",
      "--muted": "#d7e0de",
      "--line": "#9badab",
      "--mint": "#d2ffec",
      "--accent": "#2bbf40",
    },
    "#root > div",
  ],
  [
    "high-contrast light",
    "#root > .Light",
    {
      "--bg": "#f8faf7",
      "--ink": "#000",
      "--muted": "#24382f",
      "--line": "#4c6159",
      "--mint": "#0d3d30",
      "--accent": "#066a12",
    },
    "#root > .Light",
  ],
  [
    "high-contrast dim",
    "#root > .dim",
    {
      "--bg": "#000",
      "--ink": "#e8efec",
      "--muted": "#c9d5d1",
      "--line": "#8fa19e",
      "--mint": "#c7f0df",
      "--accent": "#2bbf40",
    },
    "#root > .dim",
  ],
];

function assertPalette(css: string, palette: Palette, label: string) {
  for (const [name, value] of Object.entries(palette)) {
    assert.ok(
      new RegExp(`${name}:\\s*${value}\\s*;`, "i").test(css),
      `${label}: ${name} should be ${value}`,
    );
  }
}

test("design tokens are imported once and motion uses the canonical defaults", () => {
  assert.match(styleCss.trimStart(), /^@import "\.\/tokens\.css";/);
  for (const [name, value] of [
    ["--motion-instant", "50ms"],
    ["--motion-press", "150ms"],
    ["--motion-fast", "180ms"],
    ["--motion-standard", "240ms"],
    ["--motion-spatial", "320ms"],
    ["--motion-expressive", "500ms"],
    ["--motion-error", "360ms"],
    ["--motion-scale-press", "0.97"],
    ["--motion-scale-enter", "0.97"],
    ["--motion-ease-enter", "cubic-bezier(0.16, 1, 0.3, 1)"],
    ["--motion-ease-exit", "cubic-bezier(0.4, 0, 1, 1)"],
    ["--motion-ease-standard", "cubic-bezier(0.2, 0, 0, 1)"],
    ["--motion-ease-press", "ease-out"],
  ] as const)
    assert.equal(tokenValue(name), value, `${name} drifted`);
  assert.equal((styleCss.match(/cubic-bezier\(/g) ?? []).length, 0);
  const declarations = [
    ...styleCss.matchAll(
      /\b(?:transition|animation)(?:-play-state)?\s*:\s*([^;]+);/g,
    ),
  ].map((m) => m[1].replace(/\s+/g, " ").trim());
  assert.ok(declarations.length >= 10);
  for (const value of declarations) {
    assert.ok(
      value.includes("var(--motion-") ||
        /^(?:none|paused)(?: !important)?$/.test(value) ||
        value.startsWith("breathe 28s"),
      `motion declaration must reference a token: ${value}`,
    );
  }
  // Reduced-motion token overrides (50 ms collapse) are token declarations,
  // not component durations; every other literal must be the ambient cycle.
  const withoutCollapse = styleCss.replace(/--motion-[a-z-]+:\s*[^;]+;/g, "");
  const durations = [...withoutCollapse.matchAll(/\b\d*\.?\d+(?:ms|s)\b/g)];
  assert.equal(
    durations.length,
    1,
    "only the ambient breathe cycle may be literal",
  );
  assert.match(styleCss, /animation: breathe 28s [^;]+\binfinite alternate;/);
  assert.equal((styleCss.match(/\binfinite\b/g) ?? []).length, 1);
});

test("theme selectors, colour tokens and application classes are preserved", () => {
  assertPalette(block(styleCss, "#root > div"), dark, "dark");
  assertPalette(block(styleCss, "#root > .Light"), light, "light");
  assertPalette(
    block(media(styleCss, "(prefers-color-scheme: light)"), "#root > .System"),
    light,
    "system light",
  );
  assertPalette(block(styleCss, "#root > .dim"), dim, "dim");
  for (const selector of [
    ".skip",
    ".listen",
    ".panel",
    ".volume",
    ".pill",
    ".play",
    ".row",
    ".collection",
    ".orb",
    ".layer",
    ".hint",
    ".update",
    ".immersive",
    ".dim",
    ".still",
    ".hidden",
    ".eyebrow",
    ".transport",
    ".solid",
    ".quiet",
    ".world",
    "header",
    "nav",
    "footer",
    'aside[role="alert"]',
    "dialog",
    "dialog::backdrop",
    "summary",
    ":focus-visible",
  ])
    assert.ok(styleCss.includes(selector), `missing selector ${selector}`);
  const app = read("src/main.tsx");
  assert.ok(app.includes('className={page ? "panel" : "listen"}'));
  assert.ok(app.includes('role="status"') && app.includes('role="alert"'));
});

test("accessibility rules: reduced motion, focus, targets and readable type", () => {
  const reduced = media(styleCss, "(prefers-reduced-motion: reduce)");
  assert.match(reduced, /--motion-press:\s*50ms/);
  assert.match(reduced, /--motion-scale-press:\s*1/);
  assert.match(reduced, /--motion-scale-enter:\s*1/);
  assert.match(reduced, /animation:\s*none/);
  assert.match(reduced, /transition:\s*none/);
  assert.match(styleCss, /\.still \*[\s\S]*?animation:\s*none !important/);
  assert.match(styleCss, /\.still \*[\s\S]*?transition:\s*none !important/);
  assert.match(styleCss, /\.still canvas\s*\{[^}]*animation:\s*none/);
  assert.match(
    block(styleCss, ".hidden canvas"),
    /animation-play-state:\s*paused/,
  );
  assert.match(
    block(styleCss, "button:active:not(:disabled)"),
    /scale:\s*var\(--motion-scale-press\)/,
  );
  assert.match(
    block(styleCss, ":focus-visible"),
    /outline:\s*var\(--focus-width\) solid var\(--mint\)/,
  );
  assert.match(block(styleCss, ":focus-visible"), /outline-offset:/);
  assert.doesNotMatch(allCss, /outline\s*:\s*(none|0)\b/);
  assert.equal(tokenValue("--target-min"), "44px");
  assert.match(
    block(styleCss, "\nbutton {"),
    /min-height:\s*var\(--target-min\)/,
  );
  assert.match(
    block(styleCss, "\nbutton {"),
    /min-width:\s*var\(--target-min\)/,
  );
  assert.match(
    block(styleCss, 'input[type="range"]'),
    /height:\s*var\(--target-min\)/,
  );
  const typeTokens = [
    ...tokensCss.matchAll(/(--text-[a-z-]+):\s*([\d.]+)rem/g),
  ];
  assert.ok(typeTokens.length >= 8);
  for (const [, name, amount] of typeTokens)
    assert.ok(parseFloat(amount) * 16 >= 12, `${name} below 12px`);
  const declarations = [...styleCss.matchAll(/font-size:\s*([^;]+);/g)];
  assert.ok(declarations.length > 0);
  for (const [, raw] of declarations) {
    const value = raw.trim();
    const token = value.match(/^var\((--text-[a-z-]+)\)$/);
    if (token) {
      assert.ok(
        new RegExp(`${token[1]}:\\s*[\\d.]+rem;`).test(tokensCss),
        `unknown type token ${token[1]}`,
      );
      continue;
    }
    const min = value.match(/^(?:clamp\()?([\d.]+)(rem|px)\b/);
    assert.ok(
      min && parseFloat(min[1]) * (min[2] === "rem" ? 16 : 1) >= 12,
      `text below 12px: ${value}`,
    );
  }
  assert.match(styleCss, /touch-action:\s*manipulation/);
  assert.match(styleCss, /@media \(hover: hover\)/);
  assert.match(styleCss, /env\(safe-area-inset-top\)/);
  assert.match(styleCss, /env\(safe-area-inset-bottom\)/);
  assert.match(styleCss, /env\(safe-area-inset-left\)/);
  assert.match(styleCss, /env\(safe-area-inset-right\)/);
  assert.match(styleCss, /\(pointer: coarse\)/);
  assert.match(styleCss, /prefers-contrast: more/);
  assert.match(styleCss, /prefers-reduced-transparency: reduce/);
  assert.match(
    block(styleCss, ".theme-switching *"),
    /transition:\s*none !important/,
  );
  assert.match(
    block(styleCss, 'aside[role="alert"]'),
    /animation:\s*alert-shake var\(--motion-error\)/,
  );
  assert.match(
    block(styleCss, "dialog:not(.immersive)[open]"),
    /animation:\s*enter var\(--motion-standard\) var\(--motion-ease-enter\)/,
  );
});

test("no external assets, fonts or decorative effect stacks", () => {
  assert.doesNotMatch(allCss, /https?:\/\//);
  assert.doesNotMatch(allCss, /backdrop-filter/);
  assert.doesNotMatch(allCss, /filter:\s*blur/);
  const urls = [...allCss.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
  assert.deepEqual(urls, [
    '"@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"',
  ]);
  const imports = [...allCss.matchAll(/@import\s+([^;]+);/g)].map((m) =>
    m[1].trim(),
  );
  assert.deepEqual(imports, ['"./tokens.css"']);
  const gradients = [...styleCss.matchAll(/gradient\(/g)];
  assert.equal(gradients.length, 3, "only value/content gradients remain");
  assert.match(styleCss, /mask-image:\s*linear-gradient/);
  assert.match(styleCss, /\.orb\s*\{[^}]*radial-gradient/);
  assert.match(styleCss, /input\[type="range"\]\s*\{[^}]*linear-gradient/);
});

test("colour palettes meet WCAG contrast in every theme", () => {
  const palettes: [string, Palette][] = [
    ["dark", dark],
    ["light", light],
    ["dim", dim],
  ];
  for (const [label, p] of palettes) {
    const bg = p["--bg"] === "black" ? "#000" : p["--bg"];
    assert.ok(contrast(p["--ink"], bg) >= 4.5, `${label} ink on bg`);
    assert.ok(contrast(p["--muted"], bg) >= 4.5, `${label} muted on bg`);
    assert.ok(contrast(p["--mint"], bg) >= 4.5, `${label} mint on bg`);
    assert.ok(contrast(bg, p["--mint"]) >= 4.5, `${label} bg on mint`);
    assert.ok(contrast(p["--line"], bg) >= 3, `${label} line on bg`);
    assert.ok(contrast(p["--accent"], bg) >= 3, `${label} accent on bg`);
  }
  const more = media(styleCss, "(prefers-contrast: more)");
  for (const [label, selector, palette, blockSelector] of contrastPalettes) {
    const scope = block(more, blockSelector);
    for (const [name, value] of Object.entries(palette))
      if (name !== "--bg")
        assert.ok(
          new RegExp(`${name}:\\s*${value}\\s*;`, "i").test(scope),
          `${label}: ${name}`,
        );
    const bg = palette["--bg"] === "black" ? "#000" : palette["--bg"];
    assert.ok(contrast(palette["--ink"], bg) >= 4.5, `${label} ink`);
    assert.ok(contrast(palette["--muted"], bg) >= 4.5, `${label} muted`);
    assert.ok(contrast(palette["--mint"], bg) >= 4.5, `${label} mint`);
    assert.ok(contrast(palette["--line"], bg) >= 3, `${label} line`);
    assert.ok(contrast(palette["--accent"], bg) >= 3, `${label} accent`);
    assert.ok(selector.startsWith("#root >"));
  }
  const combined = media(
    styleCss,
    "(prefers-color-scheme: light) and (prefers-contrast: more)",
  );
  assertPalette(
    block(combined, "#root > .System"),
    {
      "--ink": "#000",
      "--muted": "#24382f",
      "--line": "#4c6159",
      "--mint": "#0d3d30",
      "--accent": "#066a12",
    } as Palette,
    "high-contrast system light",
  );
});

test("docs/Design.md records published Kovina v1.3.0 alignment accurately", () => {
  const design = read("docs/Design.md");
  for (const required of [
    "## Experience direction",
    "## The eight Kovina design disciplines",
    "## Design tokens",
    "## Access",
    "## Measurable checks",
    "## Published Kovina v1.3.0 alignment",
    "released",
    "2027-01-02",
    "standards/design-experience-1.3",
    "1a97d2324915f81f65cb7aee73284e054cbbebf8",
    "Adoption level: L0 — Recorded",
    ".kovina/experience.json",
    "L1 (Accepted) and L2 (Exemplary) are not claimed",
  ])
    assert.ok(design.includes(required), `Design.md missing: ${required}`);
  assert.equal(design.includes("unpublished draft"), false);
  for (const discipline of [
    "Form",
    "Motion",
    "Material",
    "Touch",
    "Sound",
    "Presence",
    "Access",
    "Performance",
  ])
    assert.ok(design.includes(discipline), `Design.md missing ${discipline}`);
  assert.doesNotMatch(
    design,
    /(?:compliant with|complies with|conforms to|meets)\s+(?:the\s+)?(?:Kovina\s+)?(?:design\s+)?(?:standards?\s+)?v?1\.3\.0/i,
  );
  for (const token of new Set(design.match(/--[a-z][a-z0-9-]*/g) ?? []))
    assert.ok(
      new RegExp(`${token}:\\s`).test(allCss),
      `Design.md names undefined token ${token}`,
    );
});

test("AGENTS.md and CLAUDE.md are byte-identical and link the design record", () => {
  const agents = read("AGENTS.md");
  assert.equal(agents, read("CLAUDE.md"));
  const readme = read("README.md");
  const contributing = read("CONTRIBUTING.md");
  for (const [name, text] of [
    ["AGENTS.md", agents],
    ["README.md", readme],
    ["CONTRIBUTING.md", contributing],
  ] as const)
    assert.ok(
      text.includes("docs/Design.md"),
      `${name} lacks docs/Design.md link`,
    );
  for (const phrase of [
    "v0.3.0",
    "1.3.0",
    "published",
    "L0",
    "2027-01-02",
    "Official release",
  ])
    assert.ok(agents.includes(phrase), `AGENTS.md lacks: ${phrase}`);
  for (const phrase of ["v0.3.0", "officially released", "2027-01-02"])
    assert.ok(readme.includes(phrase), `README lacks: ${phrase}`);
  for (const phrase of ["v0.3.0", "latest official release"])
    assert.ok(contributing.includes(phrase), `CONTRIBUTING lacks: ${phrase}`);
  const record = JSON.parse(read(".kovina/experience.json"));
  assert.equal(record.schema, "kovina.experience/1");
  assert.equal(record.archetype, "installed-pwa");
  assert.equal(record.standards_version, "1.3.0");
  assert.equal(record.level, null);
  assert.equal(record.inspected, null);
  assert.equal(record.motion.tokens, "declared");
  assert.equal(record.motion.set, "canonical");
  assert.equal(typeof record.sound, "string");
  assert.deepEqual(
    Object.keys(record.criteria),
    Array.from({ length: 22 }, (_, i) => "EXP-A" + (i + 1)),
  );
  for (const [id, entry] of Object.entries<any>(record.criteria)) {
    assert.equal(entry.result, "unavailable", id);
    assert.ok(entry.tier >= 2 && entry.tier <= 4, id);
    assert.ok(entry.procedure.length > 10, id);
  }
  assert.deepEqual(record.exceptions, []);
  assert.equal(record.direction, "docs/experience/direction.md");
});

test("documentation links and heading anchors resolve", () => {
  const slug = (heading: string) =>
    heading
      .replace(/`/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-");
  function headings(path: string): string[] {
    const text = readFileSync(path, "utf8");
    return [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slug(m[1]));
  }
  for (const file of [
    "README.md",
    "AGENTS.md",
    "CONTRIBUTING.md",
    "docs/Design.md",
    "docs/experience/direction.md",
    "docs/Integration-v0.3.0.md",
    "docs/Contracts-v0.3.0.md",
  ]) {
    const source = read(file);
    for (const match of source.matchAll(
      /!?\[[^\]]*\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g,
    )) {
      const target = match[1].replace(/^<|>$/g, "");
      if (/^(?:https?:|mailto:|tel:|data:)/.test(target)) continue;
      const [rawPath, anchor] = target.split("#");
      const path = rawPath
        ? resolve(root, dirname(file), decodeURIComponent(rawPath))
        : resolve(root, file);
      assert.ok(existsSync(path), `${file}: broken link ${target}`);
      if (anchor && path.endsWith(".md")) {
        const ids = statSync(path).isFile() ? headings(path) : [];
        assert.ok(
          ids.includes(decodeURIComponent(anchor)),
          `${file}: missing anchor #${anchor} in ${rawPath || file}`,
        );
      }
    }
  }
});
