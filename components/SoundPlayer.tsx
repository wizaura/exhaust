"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Exhaust } from "@/lib/types";
import type { Player } from "./usePlayer";

const BARS = 32;

/** Resting bar pattern, replaced by the real waveform on first play. */
function restingBars(slug: string) {
  let seed = [...slug].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  return Array.from({ length: BARS }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.round(25 + (seed / 2 ** 32) * 60) / 100;
  });
}

async function readWaveform(url: string) {
  const bytes = await (await fetch(url)).arrayBuffer();
  const samples = (await new OfflineAudioContext(1, 1, 22050).decodeAudioData(bytes)).getChannelData(0);
  const size = Math.max(1, Math.floor(samples.length / BARS));
  const loudness = Array.from({ length: BARS }, (_, bar) => {
    let sum = 0;
    for (let i = bar * size; i < (bar + 1) * size; i++) sum += (samples[i] ?? 0) ** 2;
    return Math.sqrt(sum / size);
  });
  const max = Math.max(...loudness) || 1;
  return loudness.map((v) => Math.max(0.08, v / max));
}

export default function SoundPlayer({ item, player }: { item: Exhaust; player: Player }) {
  const { getAudio, toggle } = player;
  const isPlaying = player.playing === item.slug;
  const root = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);
  const [bars, setBars] = useState(() => restingBars(item.slug));

  // Load only the sound length, and only once the card is near the screen.
  useEffect(() => {
    if (!root.current || !item.sound) return;
    let audio: HTMLAudioElement | null = null;
    const onLength = () => {
      if (audio && Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onMove = () => {
      if (audio) setProgress(audio.duration && !audio.ended ? audio.currentTime / audio.duration : 0);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        audio = getAudio(item);
        audio?.addEventListener("durationchange", onLength);
        audio?.addEventListener("seeked", onMove);
        audio?.addEventListener("ended", onMove);
        onLength();
      },
      { rootMargin: "200px" },
    );
    observer.observe(root.current);
    return () => {
      observer.disconnect();
      audio?.removeEventListener("durationchange", onLength);
      audio?.removeEventListener("seeked", onMove);
      audio?.removeEventListener("ended", onMove);
    };
  }, [item, getAudio]);

  useEffect(() => {
    if (!isPlaying || !item.sound) return;
    if (!asked.current) {
      asked.current = true;
      readWaveform(item.sound).then(setBars, () => {}); // the resting bars are a fine fallback
    }
    const audio = getAudio(item);
    let frame = 0;
    const tick = () => {
      if (audio?.duration) setProgress(audio.currentTime / audio.duration);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, item, getAudio]);

  const status = !item.sound
    ? "Sound coming soon"
    : player.failed === item.slug
      ? "Could not play. Try again"
      : isPlaying
        ? "Playing"
        : item.soundLabel;

  return (
    <div className="player" ref={root} data-playing={isPlaying}>
      <button
        type="button"
        className="play"
        disabled={!item.sound}
        aria-label={`${isPlaying ? "Pause" : "Play"} ${item.name}`}
        onClick={() => toggle(item)}
      >
        {isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      <div className="player-main">
        <div className="player-top">
          <span className="status">{status}</span>
          <span>{duration > 0 && `${duration.toFixed(1)}s`}</span>
        </div>
        <div className="wave">
          {bars.map((height, i) => (
            <i key={i} data-on={progress > 0 && i / BARS < progress} style={{ height: `${height * 100}%` }} />
          ))}
          {item.sound && (
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              aria-label={`Position in ${item.name}`}
              onChange={(e) => {
                const audio = getAudio(item);
                if (audio?.duration) audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
