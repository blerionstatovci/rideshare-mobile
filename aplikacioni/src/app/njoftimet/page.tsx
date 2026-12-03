import Link from "next/link";
import { njoftimetEPerdoruesit, njoftimetEShoferit } from "@/lib/kerkesat";
import { RifreskoNjoftimet } from "@/components/RifreskoNjoftimet";
import { profiliIm } from "@/lib/lejet";
import Hyrja from "@/components/Hyrja";

export const dynamic = "force-dynamic";

export default async function Njoftimet() {
  let items: Awaited<ReturnType<typeof njoftimetEPerdoruesit>> = [];
  let kerkesatShoferit: Awaited<ReturnType<typeof njoftimetEShoferit>> = [];
  let gabim = false;
  let profile = null;
  try { [items, kerkesatShoferit, profile] = await Promise.all([njoftimetEPerdoruesit(), njoftimetEShoferit(), profiliIm()]); } catch { gabim = true; }
  return <main className="detail-shell"><Link className="back-link" href="/">← Udhëtimet</Link>
    <div className="detail-header"><p className="kicker">RideShare · Inbox</p><h1>Njoftimet</h1></div>
    <section className="detail-card"><p>{gabim ? "Njoftimet nuk u ngarkuan. Kontrollo migrimet e databazës." : "Kërkesat e reja për udhëtimet e tua dhe përgjigjet për kërkesat e tua."}</p>{profile ? <RifreskoNjoftimet /> : <><p>Hyr me GitHub për t’i parë njoftimet e tua.</p><Hyrja brenda={false} /></>}
      {!gabim && items.length === 0 && kerkesatShoferit.length === 0 ? <p>Nuk ke njoftime ende.</p> : null}
      {kerkesatShoferit.map((item) => <article className="request-row" key={`shofer-${item.id}`}>
        <span>{item.udhetari} kërkon vend · {item.nisja} → {item.destinacioni} · {item.data} {item.ora} · {item.statusi === "ne_pritje" ? "Në pritje" : item.statusi === "pranuar" ? "U pranua" : "U refuzua"}{!item.lexuar ? " · E re" : ""}</span>
        <Link className="action action--secondary" href={`/njoftimet/pranimi/${item.id}`}>Hap kërkesën</Link>
      </article>)}
      {items.map((item) => <article className="request-row" key={item.id}>
        <span>{item.pergjigjja === "pranuar" ? "Shoferi e pranoi" : "Shoferi e refuzoi"} kërkesën · {item.nisja} → {item.destinacioni} · {item.ora}{!item.lexuar ? " · E palexuar" : " · E lexuar"}</span>
        <Link className="action action--secondary" href={`/njoftimet/${item.id}`}>Hap udhëtimin</Link>
      </article>)}
    </section></main>;
}
