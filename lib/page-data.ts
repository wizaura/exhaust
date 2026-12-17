import "server-only";
import { loadContent, TONES } from "./content.mjs";

/**
 * Content for the pages. While developing, exhausts without a sound borrow a
 * computer-made demo so the player can be tried. The live site never does.
 */
export function getPageData() {
  const content = { ...loadContent(), tones: TONES };
  if (process.env.NODE_ENV !== "development") return { ...content, problems: [] };
  return {
    ...content,
    exhausts: content.exhausts.map((item, i) =>
      item.sound ? item : { ...item, sound: `/demo/demo-${(i % 4) + 1}.mp3`, isDemo: true },
    ),
  };
}
