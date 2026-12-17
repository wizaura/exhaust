import { loadContent } from "../lib/content.mjs";

const { exhausts, ads, problems } = loadContent();
const errors = problems.filter((p) => p.level === "error");
const warnings = problems.filter((p) => p.level === "warning");

for (const p of [...warnings, ...errors]) {
  console.log(`${p.level === "error" ? "ERROR  " : "note   "} ${p.where}: ${p.message}`);
}
const withSound = exhausts.filter((e) => e.sound).length;
const withImage = exhausts.filter((e) => e.image).length;
console.log(
  `\n${exhausts.length} exhausts (${withSound} with sound, ${withImage} with image), ` +
    `${ads.filter((a) => a.active).length} of ${ads.length} ad slots active.`,
);
if (errors.length) {
  console.log(`${errors.length} error(s) to fix before the site can be built.`);
  process.exit(1);
}
console.log("No errors.");
