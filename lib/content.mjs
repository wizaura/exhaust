// Reads every exhaust and ad folder under /public and reports mistakes.
// Used by the pages, by `npm run check` and by `npm run build`.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PUBLIC = path.join(process.cwd(), "public");
const SOUND_EXT = [".mp3", ".m4a", ".aac", ".wav", ".ogg", ".opus"];
const IMAGE_EXT = [".webp", ".png", ".jpg", ".jpeg", ".avif"];
const MB = 1024 * 1024;

export const TONES = ["Deep Bass", "Loud / Track", "Pop & Bangs", "Street Legal"];

/** @type {{ folder: string, kind: import("./types").Kind }[]} */
const GROUPS = [
  { folder: "bikes", kind: "bike" },
  { folder: "cars", kind: "car" },
];

/** @param {unknown} v */
const text = (v) => (typeof v === "string" ? v.trim() : "");
/** @param {string} v */
const simplify = (v) => v.toLowerCase().replace(/[^a-z]/g, "");

/** Folders starting with "_" are drafts and are skipped. @param {string} dir */
function listFolders(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !/^[_.]/.test(e.name))
    .map((e) => e.name);
}

/** @returns {{ exhausts: import("./types").Exhaust[], ads: import("./types").Ad[], problems: import("./types").Problem[] }} */
export function loadContent() {
  /** @type {import("./types").Problem[]} */
  const problems = [];
  /** @type {Map<string, string>} */
  const seenSounds = new Map();
  /** @type {Map<string, string>} */
  const seenImages = new Map();
  /** @type {Map<string, string>} */
  const seenSlugs = new Map();

  /** @param {string} where @param {string} message */
  const error = (where, message) => problems.push({ level: "error", where, message });
  /** @param {string} where @param {string} message */
  const warn = (where, message) => problems.push({ level: "warning", where, message });

  /** @param {string} where @param {string} file @returns {Record<string, unknown> | null} */
  function readJson(where, file) {
    const full = path.join(PUBLIC, where, file);
    if (!fs.existsSync(full)) {
      error(where, `${file} is missing`);
      return null;
    }
    try {
      const data = JSON.parse(fs.readFileSync(full, "utf8").replace(/^﻿/, ""));
      if (data && typeof data === "object" && !Array.isArray(data)) return data;
      error(where, `${file} must be a { ... } block`);
    } catch (e) {
      error(where, `${file} has a typing mistake: ${e instanceof Error ? e.message : e}`);
    }
    return null;
  }

  /**
   * Finds the one sound or image in a folder. Returns null when there is none, undefined after an error.
   * @param {string} where @param {string[]} extensions @param {string} label
   * @param {Map<string, string>} seen @param {number} maxBytes
   */
  function findFile(where, extensions, label, seen, maxBytes) {
    const dir = path.join(PUBLIC, where);
    const files = fs
      .readdirSync(dir)
      .filter((f) => extensions.includes(path.extname(f).toLowerCase()));
    if (files.length === 0) return null;
    if (files.length > 1) {
      error(where, `has ${files.length} ${label} files (${files.join(", ")}). Keep only one`);
      return undefined;
    }
    const bytes = fs.readFileSync(path.join(dir, files[0]));
    if (bytes.length === 0) {
      error(where, `${files[0]} is empty`);
      return undefined;
    }
    if (bytes.length > maxBytes) {
      warn(where, `${files[0]} is ${(bytes.length / MB).toFixed(1)} MB and will load slowly. Aim for under ${maxBytes / MB} MB`);
    }
    const hash = createHash("sha256").update(bytes).digest("hex");
    const twin = seen.get(hash);
    if (twin && label === "sound") error(where, `has exactly the same sound as ${twin}. One of them is wrong`);
    else if (twin) warn(where, `has exactly the same ${label} as ${twin}`);
    else seen.set(hash, where);
    // The version changes with the file, so visitors never hear an old cached sound.
    return `/${where}/${encodeURIComponent(files[0])}?v=${hash.slice(0, 8)}`;
  }

  /** @type {(import("./types").Exhaust & { order: number })[]} */
  const exhausts = [];

  for (const { folder, kind } of GROUPS) {
    for (const slug of listFolders(path.join(PUBLIC, "exhausts", folder))) {
      const where = `exhausts/${folder}/${slug}`;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
        error(where, "folder name may only use small letters, numbers and single dashes");
        continue;
      }
      const twin = seenSlugs.get(slug);
      if (twin) {
        error(where, `has the same folder name as ${twin}`);
        continue;
      }
      seenSlugs.set(slug, where);

      const info = readJson(where, "info.json");
      if (!info) continue;
      const missing = ["brand", "name", "recordedOn", "tone"].filter((k) => !text(info[k]));
      if (missing.length) {
        error(where, `info.json needs: ${missing.join(", ")}`);
        continue;
      }
      const tone = TONES.find((t) => simplify(t) === simplify(text(info.tone)));
      if (!tone) {
        error(where, `tone "${info.tone}" is unknown. Use one of: ${TONES.join(", ")}`);
        continue;
      }

      const sound = findFile(where, SOUND_EXT, "sound", seenSounds, 2 * MB);
      const image = findFile(where, IMAGE_EXT, "image", seenImages, 0.5 * MB);
      if (sound === null) warn(where, 'no sound yet. Card shows "Sound coming soon"');
      else if (sound && /\.(ogg|opus)\?/i.test(sound)) warn(where, "ogg/opus may not play on older iPhones. Use mp3");
      if (image === null) warn(where, "no image yet. Card shows a drawing");

      exhausts.push({
        slug,
        kind,
        brand: text(info.brand),
        name: text(info.name),
        recordedOn: text(info.recordedOn),
        tone,
        price: text(info.price),
        soundLabel: text(info.soundLabel) || "Cold start + rev",
        sound: sound ?? null,
        isDemo: false,
        image: image ?? null,
        order: typeof info.order === "number" ? info.order : 1000,
      });
    }
  }

  exhausts.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

  /** @type {import("./types").Ad[]} */
  const ads = [];
  for (const name of listFolders(path.join(PUBLIC, "ads"))) {
    const where = `ads/${name}`;
    const match = /^slot-([1-9]\d*)$/.exec(name);
    if (!match) {
      error(where, "folder name must look like slot-1, slot-2, slot-3");
      continue;
    }
    const info = readJson(where, "ad.json");
    if (!info) continue;
    const active = info.active === true;
    if (!active && info.active !== false) error(where, '"active" must be true or false, without quotes');
    const link = text(info.link);
    if (active && !text(info.title)) error(where, "an active ad needs a title");
    if (active && !/^(https?:\/\/|mailto:|tel:)\S+$/i.test(link)) {
      error(where, "an active ad needs a full link, such as https://example.com");
    }
    ads.push({
      slot: Number(match[1]),
      active,
      title: text(info.title),
      text: text(info.text),
      button: text(info.button) || "Visit",
      link,
      image: findFile(where, IMAGE_EXT, "image", seenImages, 0.5 * MB) ?? null,
    });
  }
  ads.sort((a, b) => a.slot - b.slot);

  return { exhausts, ads, problems };
}
