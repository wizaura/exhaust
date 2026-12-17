"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Exhaust } from "@/lib/types";

/** One player for the whole page: starting a sound always stops the previous one. */
export function usePlayer() {
  const audios = useRef(new Map<string, HTMLAudioElement>());
  const [playing, setPlaying] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  const getAudio = useCallback((item: Exhaust) => {
    if (!item.sound) return null;
    let audio = audios.current.get(item.slug);
    if (!audio) {
      audio = new Audio();
      audio.preload = "metadata";
      audio.src = item.sound;
      const stopped = () => setPlaying((now) => (now === item.slug ? null : now));
      audio.addEventListener("ended", stopped);
      audio.addEventListener("pause", stopped);
      audios.current.set(item.slug, audio);
    }
    return audio;
  }, []);

  const toggle = useCallback(
    (item: Exhaust) => {
      const audio = getAudio(item);
      if (!audio) return;
      if (!audio.paused) {
        audio.pause();
        return;
      }
      for (const other of audios.current.values()) {
        if (other === audio) continue;
        other.pause();
        // Each switch starts from the cold start, so A and B are comparable.
        if (other.currentTime > 0) other.currentTime = 0;
      }
      if (audio.error) audio.load();
      setFailed(null);
      setPlaying(item.slug);
      audio.play().catch((e: DOMException) => {
        if (e.name === "AbortError") return; // stopped before it started
        setPlaying((now) => (now === item.slug ? null : now));
        setFailed(item.slug);
      });
    },
    [getAudio],
  );

  useEffect(() => {
    const all = audios.current;
    return () => {
      all.forEach((a) => a.pause());
      all.clear();
    };
  }, []);

  return { playing, failed, toggle, getAudio };
}

export type Player = ReturnType<typeof usePlayer>;
