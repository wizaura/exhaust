// Asks a few questions, then creates a correctly named exhaust folder.
import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { TONES } from "../lib/content.mjs";

const rl = createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();

/** @param {string} question */
async function ask(question, required = true) {
  for (;;) {
    process.stdout.write(question);
    const { value, done } = await lines.next();
    if (done) {
      console.log("\nCancelled.");
      process.exit(1);
    }
    if (value.trim() || !required) return value.trim();
  }
}

/** @param {string} question @param {string[]} options */
async function choose(question, options) {
  options.forEach((o, i) => console.log(`  ${i + 1}. ${o}`));
  for (;;) {
    const pick = options[Number(await ask(question)) - 1];
    if (pick) return pick;
  }
}

/** @param {string} s */
const slugify = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const group = await choose("Bike or car? ", ["bikes", "cars"]);
const brand = await ask("Exhaust brand (e.g. Akrapovic): ");
const name = await ask("Exhaust name (e.g. Titanium Slip-On): ");
const recordedOn = await ask("Recorded on (e.g. Yamaha MT-07): ");
const tone = await choose("Tone? ", TONES);
const price = await ask("Price text (Enter to skip): ", false);
rl.close();

const fullName = slugify(name).startsWith(slugify(brand)) ? name : `${brand} ${name}`;
const slug = slugify(`${fullName} ${recordedOn}`);
const root = path.join(process.cwd(), "public", "exhausts");
if (!slug || ["bikes", "cars"].some((g) => fs.existsSync(path.join(root, g, slug)))) {
  console.log(`\nA folder called "${slug}" already exists. Nothing was changed.`);
  process.exit(1);
}
const dir = path.join(root, group, slug);
fs.mkdirSync(dir, { recursive: true });
const info = { brand, name, recordedOn, tone, price, soundLabel: "Cold start + rev" };
fs.writeFileSync(path.join(dir, "info.json"), JSON.stringify(info, null, 2) + "\n");
console.log(`\nCreated ${dir}\nNow put sound.mp3 and image.png in that folder.`);
