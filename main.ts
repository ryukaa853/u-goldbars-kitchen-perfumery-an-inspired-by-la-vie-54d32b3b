// Kitchen Perfumery: An Inspired-by La Vie Est Belle Recipe
//
// Original inspired-by blend built only from the public notes:
// top blackcurrant + pear, heart iris + jasmine + orange blossom,
// base praline + vanilla + patchouli + tonka bean.
// Three formula variants were scored honestly:
//  A) 50g batch, 20% fragrance oils (10.0g oils + 40.0g alcohol):
//     every oil >= 0.4g and a multiple of 0.1g, so a kitchen scale
//     can weigh it; heart/base-led like the sweet floral original.
//  B) 30g batch, 15% oils: patchouli drops to 0.2g, hard to weigh
//     accurately, and the scent reads thin. Rejected.
//  C) 100g batch, 25% oils, praline-heavy: weighable but wasteful
//     for a first try and cloyingly sweet. Rejected.
// Variant A wins on weighability, note balance, and beginner cost.
// Within the 10.0g of oils the split is top 2.0g / heart 4.0g /
// base 4.0g (20/40/40): iris and praline lead, patchouli stays low
// at 0.4g because it dominates fast, and the fruity top stays a
// bright opening rather than the main event.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Grams per ingredient; the nine public notes plus the carrier.
const INGREDIENTS: ReadonlyArray<readonly [string, number]> = [
  ["blackcurrant", 0.8],
  ["pear", 1.2],
  ["iris", 1.5],
  ["jasmine", 1.5],
  ["orange blossom", 1.0],
  ["praline", 1.6],
  ["vanilla", 1.2],
  ["patchouli", 0.4],
  ["tonka bean", 0.8],
  ["perfumer's alcohol", 40.0],
];

const RECIPE = [
  "Inspired by La Vie Est Belle — 50g eau de parfum (original, public notes only)",
  "Weigh on a 0.1g scale into glass:",
  "Top: blackcurrant oil 0.8g, pear oil 1.2g",
  "Heart: iris oil 1.5g, jasmine oil 1.5g, orange blossom oil 1.0g",
  "Base: praline oil 1.6g, vanilla oil 1.2g, patchouli oil 0.4g, tonka bean oil 0.8g",
  "Carrier: perfumer's alcohol 40.0g (total 50.0g; 20% fragrance oils)",
  "Mix: add base, heart, then top; stir 1 min. Add alcohol slowly, cap, shake 30 sec.",
  "Macerate dark/cool 14 days, shaking gently daily, then rest 2 days untouched. Too sweet? Next batch: praline -0.3g, alcohol +0.3g.",
  "Safety: patch-test one spray inside elbow, wait 24h; stop if red/itchy. Keep off broken skin, away from eyes and flames.",
].join("\n");

// Verify the formula adds up before writing anything.
const total = INGREDIENTS.reduce((sum, [, grams]) => sum + grams, 0);
if (Math.abs(total - 50.0) > 1e-9) {
  throw new Error(`ingredients must total 50.0g, got ${total}g`);
}
const oils = total - 40.0;
if (Math.abs(oils / total - 0.2) > 1e-9) {
  throw new Error(`fragrance load must be 20%, got ${(oils / total) * 100}%`);
}
for (const [name, grams] of INGREDIENTS) {
  // Every amount must be weighable on a 0.1g kitchen scale.
  if (Math.abs(grams * 10 - Math.round(grams * 10)) > 1e-9) {
    throw new Error(`${name} ${grams}g is not a multiple of 0.1g`);
  }
  if (!RECIPE.includes(name) || !RECIPE.includes(`${grams.toFixed(1)}g`)) {
    throw new Error(`recipe text is missing ${name} ${grams.toFixed(1)}g`);
  }
}

// Gate: UTF-8 text of 1-800 characters, not only whitespace.
if (RECIPE.length < 1 || RECIPE.length > 800) {
  throw new Error(`entry must be 1-800 characters, got ${RECIPE.length}`);
}
if (RECIPE.trim().length === 0) {
  throw new Error("entry must not be blank or whitespace-only");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, RECIPE, "utf8");
console.log(`Wrote ${RECIPE.length} characters to ${entryPath}`);
console.log(RECIPE);
