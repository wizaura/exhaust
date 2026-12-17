"use client";

import { Check, Share2 } from "lucide-react";
import type { Exhaust } from "@/lib/types";
import { ExhaustArt } from "./ExhaustArt";
import SoundPlayer from "./SoundPlayer";
import type { Player } from "./usePlayer";

type Props = {
  item: Exhaust;
  player: Player;
  compared: boolean;
  focused: boolean;
  onCompare: () => void;
  onShare: () => void;
};

/** Cars get the car muffler; bikes vary between the three bike cans. */
function artFor(item: Exhaust) {
  if (item.kind === "car") return 3;
  return [...item.slug].reduce((n, c) => n + c.charCodeAt(0), 0) % 3;
}

export default function ExhaustCard({ item, player, compared, focused, onCompare, onShare }: Props) {
  return (
    <article
      id={item.slug}
      className="card"
      data-active={compared || focused}
      data-playing={player.playing === item.slug}
    >
      <div className="card-media">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export serves the file as is
          <img src={item.image} alt={`${item.name} exhaust`} loading="lazy" decoding="async" />
        ) : (
          <ExhaustArt variant={artFor(item)} />
        )}
        <div className="badges">
          <span className="badge">{item.kind}</span>
          <span className="badge" data-tone={item.tone}>
            {item.tone}
          </span>
          {item.isDemo && (
            <span className="badge" data-tone="demo">
              Demo sound
            </span>
          )}
        </div>
        <button type="button" className="share" aria-label={`Share ${item.name}`} onClick={onShare}>
          <Share2 />
        </button>
      </div>

      <div className="card-body">
        <div className="card-head">
          <p className="brand">{item.brand}</p>
          <button type="button" className="compare" aria-pressed={compared} disabled={!item.sound} onClick={onCompare}>
            <span className="box">{compared && <Check strokeWidth={4} />}</span>
            Compare
          </button>
        </div>
        <h2>{item.name}</h2>
        <p className="recorded">
          Recorded on: <strong>{item.recordedOn}</strong>
        </p>
        {item.price && <p className="price">{item.price}</p>}
        <SoundPlayer item={item} player={player} />
      </div>
    </article>
  );
}
