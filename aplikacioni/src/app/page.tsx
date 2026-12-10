/* eslint-disable @next/next/no-html-link-for-pages -- Native navigation keeps the server-rendered landing page free of router hydration and prefetch work. */
import { KartaUdhetimi } from "@/components/KartaUdhetimi";
import Hyrja from "@/components/Hyrja";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";

export const dynamic = "force-dynamic";

export default async function Home() {
  let udhetimet: Udhetim[];
  let autentikuar = false;

  try {
    udhetimet = await lexoUdhetimet();
  } catch {
    return (
      <main className="detail-shell">
        <p className="kicker">RideShare · Neon</p>
        <h1>RideShare</h1>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <a className="action action--secondary" href="/">
          Provo përsëri
        </a>
      </main>
    );
  }

  try {
    const session = await getServerSession(authOptions);
    autentikuar = Boolean(session?.user?.id);
  } catch {
    // Lista e udhëtimeve mbetet e përdorshme edhe nëse sesioni s'lexohet.
  }

  return (
    <main className="shell">
      <header className="hero">
        <div className="brand-mark" aria-hidden="true">
          RS
        </div>
        <div>
          <p className="kicker">RIDE / SHARE / AAB</p>
          <h1>Udhëtimet për në AAB.</h1>
          <p className="hero__copy">
            Zgjidh një nisje, kontrollo detajet dhe kërko vendin tënd.
          </p>
        </div>
      </header>

      <p>
        <Hyrja brenda={false} />
      </p>
      <p><a className="action action--secondary" href="/panel">Paneli im · zgjidh rolin ose publiko udhëtim</a> <a href="/njoftimet">Njoftimet</a></p>

      <section className="section-heading" aria-labelledby="trip-list-heading">
        <div>
          <p className="kicker">Burimi: Neon · të dhëna fiktive</p>
          <h2 id="trip-list-heading">Gjej udhëtimin tënd</h2>
        </div>
        <span className="trip-count">{udhetimet.length} udhëtime</span>
      </section>

      {udhetimet.length === 0 ? (
        <p>Nuk ka udhëtime për momentin.</p>
      ) : (
        <div className="trip-list">
          {udhetimet.map((udhetim) => (
            <KartaUdhetimi key={udhetim.id} udhetim={udhetim} autentikuar={autentikuar} />
          ))}
        </div>
      )}

      <footer className="footer-note">
        Kërkesat ruhen në server; vendi konfirmohet vetëm pas pranimit nga shoferi.
      </footer>
    </main>
  );
}
