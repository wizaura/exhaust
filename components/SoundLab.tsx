"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Volume2 } from "lucide-react";
import config from "@/site.config.json";
import type { Ad, Exhaust, Kind, Problem } from "@/lib/types";
import AdSlots from "./AdSlots";
import CompareBar from "./CompareBar";
import { ArtSprite } from "./ExhaustArt";
import ExhaustCard from "./ExhaustCard";
import { usePlayer } from "./usePlayer";

const KINDS: { value: Kind | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "bike", label: "Bikes" },
  { value: "car", label: "Cars" },
];

type Props = {
  exhausts: Exhaust[];
  ads: Ad[];
  tones: string[];
  problems: Problem[];
  focus?: string;
};

export default function SoundLab({ exhausts, ads, tones, problems, focus }: Props) {
  const player = usePlayer();
  const [kind, setKind] = useState<Kind | "all">("all");
  const [tone, setTone] = useState("");
  const [query, setQuery] = useState("");
  const [compare, setCompare] = useState<string[]>([]);
  const [toast, setToast] = useState("");

  const focused = exhausts.find((e) => e.slug === focus);
  const errorCount = problems.filter((p) => p.level === "error").length;

  useEffect(() => {
    if (focus) document.getElementById(focus)?.scrollIntoView({ block: "center" });
  }, [focus]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const visible = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return exhausts.filter((e) => {
      const haystack = `${e.brand} ${e.name} ${e.recordedOn}`.toLowerCase();
      return (
        (kind === "all" || e.kind === kind) &&
        (!tone || e.tone === tone) &&
        words.every((w) => haystack.includes(w))
      );
    });
  }, [exhausts, kind, tone, query]);

  const compared = compare.flatMap((slug) => exhausts.find((e) => e.slug === slug) ?? []);

  function toggleCompare(slug: string) {
    setCompare((now) =>
      // A third pick replaces B.
      now.includes(slug) ? now.filter((s) => s !== slug) : [...now.slice(0, 1), slug],
    );
  }

  async function share(item: Exhaust) {
    const url = `${window.location.origin}/sound/${item.slug}/`;
    try {
      if ("share" in navigator && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: `${item.name} on ${item.recordedOn}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setToast("Link copied");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setToast("Could not share the link");
    }
  }

  function resetFilters() {
    setKind("all");
    setTone("");
    setQuery("");
  }

  return (
    <>
      <ArtSprite />
      <main className="wrap" data-dock={compared.length > 0}>
        {problems.length > 0 && (
          <details className="problems">
            <summary>
              Only shown on your computer: {errorCount} errors and {problems.length - errorCount} notes about your files
            </summary>
            <ul>
              {problems.map((p, i) => (
                <li key={i} data-level={p.level}>
                  <b>{p.where}</b>: {p.message}
                </li>
              ))}
            </ul>
          </details>
        )}

        <header className="hero">
          <a href={config.mainSite} className="logo">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export serves the file as is */}
            <img src="/logo.png" alt="98 Auto main site" width={96} height={64} />
          </a>
          <p className="eyebrow">
            <Volume2 /> 98Auto Sound Lab
          </p>
          <h1>
            {focused
              ? `Hear the ${focused.name} on the ${focused.recordedOn}.`
              : "Hear Your Next Exhaust Before You Buy It."}
          </h1>
          <p className="intro">
            Cold starts and revs from bike and car exhausts. Tap play, compare tones, and pick your setup.
          </p>
        </header>

        <div className="filters">
          <div className="filters-top">
            <div className="kinds" role="group" aria-label="Vehicle">
              {KINDS.map((k) => (
                <button key={k.value} type="button" aria-pressed={kind === k.value} onClick={() => setKind(k.value)}>
                  {k.label}
                </button>
              ))}
            </div>
            <label className="search">
              <Search />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search brand, model, or bike/car…"
                aria-label="Search exhausts"
              />
            </label>
          </div>
          <div className="filters-bottom">
            <div className="tones" role="group" aria-label="Tone">
              {["", ...tones].map((t) => (
                <button key={t} type="button" aria-pressed={tone === t} onClick={() => setTone(t)}>
                  {t || "All Tones"}
                </button>
              ))}
            </div>
            <p className="count" aria-live="polite">
              {visible.length} {visible.length === 1 ? "setup" : "setups"}
            </p>
          </div>
        </div>

        <AdSlots ads={ads} />

        <section className="grid" aria-label="Exhaust sounds">
          {visible.map((item) => (
            <ExhaustCard
              key={item.slug}
              item={item}
              player={player}
              compared={compare.includes(item.slug)}
              focused={item.slug === focus}
              onCompare={() => toggleCompare(item.slug)}
              onShare={() => share(item)}
            />
          ))}
        </section>
        {visible.length === 0 && (
          <div className="empty-state">
            <p>No exhaust matches those filters.</p>
            <button type="button" className="ad-button" onClick={resetFilters}>
              Show all
            </button>
          </div>
        )}

        <footer className="footer">
          <a href={config.mainSite}>98auto.com</a>
          <a href={config.advertiseLink}>Advertise here</a>
          <p>Sound varies with the vehicle, the tune and your speakers.</p>
        </footer>
      </main>

      <CompareBar items={compared} player={player} onRemove={toggleCompare} onClear={() => setCompare([])} />
      <div className="toast" role="status" data-show={!!toast}>
        {toast}
      </div>
    </>
  );
}
