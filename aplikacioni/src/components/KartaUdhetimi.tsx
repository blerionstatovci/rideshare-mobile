import { PreferuariUdhetimit } from "@/components/PreferuariUdhetimit";
import type { Udhetim } from "@/lib/udhetimet";

export function KartaUdhetimi({
  udhetim,
  autentikuar,
}: {
  udhetim: Udhetim;
  autentikuar: boolean;
}) {
  const kaVende = udhetim.vende > 0;
  return (
    <article className="trip-card">
      <div className="trip-card__topline">
        <span className="trip-card__number">{udhetim.id.slice(0, 8)}</span>
        <span
          className={
            kaVende ? "availability" : "availability availability--closed"
          }
        >
          {kaVende ? `${udhetim.vende} vende të lira` : "Plot"}
        </span>
      </div>
      <div className="route">
        <div>
          <span className="eyebrow">Nisja</span>
          <strong>{udhetim.nisja}</strong>
        </div>
        <span className="route__arrow" aria-hidden="true">
          →
        </span>
        <div>
          <span className="eyebrow">Destinacioni</span>
          <strong>{udhetim.destinacioni}</strong>
        </div>
      </div>
      <div className="trip-card__meta">
        <span>{udhetim.data}</span>
        <span>{udhetim.ora}</span>
        <span>{udhetim.shoferi}</span>
        <span>{udhetim.vendtakimi}</span>
      </div>
      <div className="trip-card__actions">
        {kaVende ? (
          <a
            className="action action--secondary"
            href={`/udhetimi/${udhetim.id}`}
          >
            Shiko detajet <span aria-hidden="true">↗</span>
          </a>
        ) : (
          <button className="action action--disabled" disabled>
            Nuk ka vende të lira
          </button>
        )}
        {autentikuar ? (
          <PreferuariUdhetimit
            udhetimId={udhetim.id}
            pershkrimi={`${udhetim.nisja} – ${udhetim.destinacioni}`}
          />
        ) : (
          <a
            className="action action--favorite"
            href={`/api/auth/signin?callbackUrl=${encodeURIComponent(`/udhetimi/${udhetim.id}`)}`}
          >
            Hyr për të ruajtur
          </a>
        )}
      </div>
    </article>
  );
}
