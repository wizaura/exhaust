import { ArrowRight, Megaphone } from "lucide-react";
import config from "@/site.config.json";
import type { Ad } from "@/lib/types";

export default function AdSlots({ ads }: { ads: Ad[] }) {
  if (ads.length === 0) return null;
  return (
    <section className="ads" aria-label="Sponsors">
      <div className="ads-head">
        <h2>Featured partners</h2>
        <a href={config.advertiseLink}>Rent a slot</a>
      </div>
      <div className="ads-row">
        {ads.map((ad) => (
          <a
            key={ad.slot}
            className="ad"
            data-active={ad.active}
            href={ad.active ? ad.link : config.advertiseLink}
            {...(ad.active && { target: "_blank", rel: "sponsored noopener" })}
          >
            {ad.active && ad.image && (
              // eslint-disable-next-line @next/next/no-img-element -- static export serves the file as is
              <img src={ad.image} alt="" />
            )}
            <span className="ad-copy">
              <span className="ad-label">
                <Megaphone /> {ad.active ? "Sponsored" : `Ad slot #${ad.slot}`}
              </span>
              <strong>{ad.active ? ad.title : "Your brand here"}</strong>
              <span className="ad-text">{ad.active ? ad.text : "Shown right above the sounds"}</span>
            </span>
            <span className="ad-button">
              {ad.active ? ad.button : "Advertise"} <ArrowRight />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
