import Link from "next/link";
import Hyrja from "@/components/Hyrja";
import { RolePicker, TripCreateForm } from "@/components/MenaxhimiShoferit";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Panel() {
  let profile;
  let trips: { id: string; nisja: string; destinacioni: string; data: string; ora: string; vende: number }[] = [];
  try {
    profile = await profiliIm();
    if (profile?.roli === "shofer") {
      const sql = getSql();
      trips = await sql`SELECT id, nisja, destinacioni, data::TEXT AS data, ora, vende FROM udhetimet WHERE shofer_id = ${profile.id} ORDER BY data, ora` as typeof trips;
    }
  } catch {
    return <main className="detail-shell"><Link className="back-link" href="/">← Udhëtimet</Link><h1>Paneli nuk u ngarkua</h1><p role="alert">Kontrollo lidhjen dhe migrimet e databazës.</p><Link href="/panel">Provo sërish</Link></main>;
  }

  return <main className="detail-shell">
    <Link className="back-link" href="/">← Kthehu te udhëtimet</Link>
    <div className="detail-header"><p className="kicker">RideShare · Llogaria</p><h1>Paneli im</h1></div>
    <section className="detail-card panel-card">
      <p><Link className="action action--secondary" href="/njoftimet">Njoftimet dhe kërkesat</Link></p>
      {!profile ? <><p>Hyr me GitHub për të zgjedhur rolin dhe për të përdorur RideShare.</p><Hyrja brenda={false} /></> : <>
        <p>Përshëndetje, {profile.emri}. ID GitHub: <code>{profile.id}</code></p>
        <Hyrja brenda />
        <RolePicker role={profile.roli} />
        {profile.roli === "shofer" ? <>
          <TripCreateForm />
          <section className="request-state"><h2>Udhëtimet e mia</h2>{trips.length ? trips.map((trip) => <p key={trip.id}><Link href={`/udhetimi/${trip.id}`}>{trip.nisja} → {trip.destinacioni} · {trip.data} {trip.ora} · {trip.vende} vende</Link></p>) : <p>Ende nuk ke publikuar udhëtim.</p>}</section>
        </> : <p>Zgjidh shofer nëse dëshiron të publikosh udhëtim; si udhëtar mund të kërkosh vend nga faqja e detajeve.</p>}
      </>}
    </section>
  </main>;
}
