"use client";

import { ArrowLeftRight, Pause, Play, Trash2, X } from "lucide-react";
import type { Exhaust } from "@/lib/types";
import type { Player } from "./usePlayer";

type Props = {
  items: Exhaust[];
  player: Player;
  onRemove: (slug: string) => void;
  onClear: () => void;
};

export default function CompareBar({ items, player, onRemove, onClear }: Props) {
  if (items.length === 0) return null;
  return (
    <section className="dock" aria-label="Compare two sounds">
      <div className="dock-head">
        <ArrowLeftRight />
        <h2>A/B sound compare</h2>
        <p>Tap A or B to switch instantly</p>
        <button type="button" onClick={onClear}>
          <Trash2 /> Clear
        </button>
      </div>
      <div className="dock-row">
        {items.map((item, i) => {
          const isPlaying = player.playing === item.slug;
          const letter = "AB"[i];
          return (
            <div className="dock-item" key={item.slug} data-playing={isPlaying}>
              <button
                type="button"
                className="play"
                aria-label={`${isPlaying ? "Pause" : "Play"} ${letter}: ${item.name}`}
                onClick={() => player.toggle(item)}
              >
                {isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
              </button>
              <div className="dock-copy">
                <strong>
                  <b>{letter}</b> {item.name}
                </strong>
                <span>
                  {item.recordedOn} · {item.tone}
                </span>
              </div>
              <button
                type="button"
                className="remove"
                aria-label={`Remove ${item.name}`}
                onClick={() => onRemove(item.slug)}
              >
                <X />
              </button>
            </div>
          );
        })}
        {items.length === 1 && <div className="dock-item empty">Pick another exhaust as B</div>}
      </div>
    </section>
  );
}
