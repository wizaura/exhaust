/** Drawings shown until a real image is added. Render <ArtSprite /> once per page. */
export function ArtSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        <linearGradient id="art-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b7078" />
          <stop offset=".35" stopColor="#3b3f46" />
          <stop offset="1" stopColor="#17181b" />
        </linearGradient>
        <linearGradient id="art-burn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff6a2b" />
          <stop offset=".6" stopColor="#ff8a4c" />
          <stop offset="1" stopColor="#4d7dff" />
        </linearGradient>
        <symbol id="art-0" viewBox="0 0 240 110">
          <path d="M18 92C50 88 58 70 96 62" stroke="#3d3f44" strokeWidth="15" strokeLinecap="round" fill="none" />
          <path d="M90 42 204 18v58L96 82Z" fill="url(#art-metal)" />
          <path d="m122 35 5 43m34-51 4 51" stroke="#15161a" strokeWidth="1.5" />
          <ellipse cx="204" cy="47" rx="11" ry="29" fill="#08080a" stroke="url(#art-burn)" strokeWidth="3.5" />
        </symbol>
        <symbol id="art-1" viewBox="0 0 240 110">
          <path d="M18 86c30-2 38-20 70-26" stroke="#3d3f44" strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M94 28h98c22 0 30 12 30 27s-8 27-30 27H94c-10 0-14-8-14-27s4-27 14-27Z" fill="url(#art-metal)" />
          <path d="M134 28v54m7-54v54" stroke="#7d838c" strokeWidth="2" />
          <path d="M204 31c14 8 14 40 0 48" fill="#0b0b0d" stroke="#555a62" strokeWidth="2" />
          <rect x="156" y="46" width="34" height="18" rx="2" fill="#ff4d12" />
        </symbol>
        <symbol id="art-2" viewBox="0 0 240 110">
          <path d="M14 37h70M14 79h70" stroke="#3d3f44" strokeWidth="11" strokeLinecap="round" />
          <path d="m78 27 136-13v34L78 47ZM78 69l136-7v34L78 89Z" fill="url(#art-metal)" />
          <ellipse cx="214" cy="31" rx="7" ry="17" fill="#08080a" stroke="#a0a6af" strokeWidth="2" />
          <ellipse cx="214" cy="79" rx="7" ry="17" fill="#08080a" stroke="#a0a6af" strokeWidth="2" />
        </symbol>
        <symbol id="art-3" viewBox="0 0 240 110">
          <path d="M14 55h44" stroke="#3d3f44" strokeWidth="14" strokeLinecap="round" />
          <path d="M160 38h52M160 74h52" stroke="#4a4d53" strokeWidth="24" />
          <rect x="50" y="18" width="118" height="74" rx="20" fill="url(#art-metal)" />
          <path d="M72 20v70m74-70v70" stroke="#15161a" strokeWidth="2" />
          <ellipse cx="213" cy="38" rx="7" ry="13" fill="#08080a" stroke="url(#art-burn)" strokeWidth="3" />
          <ellipse cx="213" cy="74" rx="7" ry="13" fill="#08080a" stroke="url(#art-burn)" strokeWidth="3" />
        </symbol>
      </defs>
    </svg>
  );
}

export function ExhaustArt({ variant }: { variant: number }) {
  return (
    <svg viewBox="0 0 240 110" className="art" aria-hidden>
      <use href={`#art-${variant}`} />
    </svg>
  );
}
