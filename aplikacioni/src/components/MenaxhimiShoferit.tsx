"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type TripDraft = { id: string; nisja: string; destinacioni: string; data: string; ora: string; vendtakimi: string; vende: number };
const STORAGE = "rideshare-trip-drafts-v1";

async function sendTrip(trip: TripDraft) {
  return fetch("/api/udhetimet/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(trip), cache: "no-store" });
}

export function RolePicker({ role }: { role: "udhetar" | "shofer" }) {
  const router = useRouter();
  const [selected, setSelected] = useState(role);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/profili/roli", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ roli: selected }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Roli nuk u ruajt.");
      setMessage("Roli u ruajt."); router.refresh();
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : "Roli nuk u ruajt. Kontrollo lidhjen."); }
    finally { setBusy(false); }
  }
  return <div className="role-picker"><label htmlFor="role">Roli yt</label><select id="role" value={selected} onChange={(event) => setSelected(event.target.value as typeof role)}><option value="udhetar">Udhëtar</option><option value="shofer">Shofer</option></select><button className="action action--secondary" disabled={busy || selected === role} onClick={() => void save()}>Ruaj rolin</button>{message ? <p role="status">{message}</p> : null}</div>;
}

export function TripCreateForm() {
  const router = useRouter();
  const [queue, setQueue] = useState<TripDraft[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const attempted = useRef("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { setQueue(JSON.parse(localStorage.getItem(STORAGE) ?? "[]") as TripDraft[]); } catch { localStorage.removeItem(STORAGE); }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let running = false;
    async function flush(force = false) {
      const drafts = queue;
      const signature = drafts.map((draft) => draft.id).join(",");
      if (!navigator.onLine || !drafts.length || running || (!force && attempted.current === signature)) return;
      attempted.current = signature; running = true;
      setBusy(true);
      const remaining: TripDraft[] = [];
      for (const draft of drafts) {
        try {
          const response = await sendTrip(draft);
          if (response.ok) continue;
          if (response.status === 503 || response.status === 401) { remaining.push(draft); continue; }
          const body = await response.json(); setMessage(body.error ?? "Drafti nuk u publikua.");
        } catch { remaining.push(draft); }
      }
      localStorage.setItem(STORAGE, JSON.stringify(remaining)); attempted.current = remaining.map((draft) => draft.id).join(","); setQueue(remaining); setBusy(false); running = false;
      if (drafts.length !== remaining.length) { setMessage("Udhëtimi i ruajtur offline u publikua."); router.refresh(); }
    }
    const online = () => { attempted.current = ""; void flush(true); };
    window.addEventListener("online", online); void flush();
    return () => window.removeEventListener("online", online);
  }, [queue, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("");
    setBusy(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const draft: TripDraft = { id: crypto.randomUUID(), nisja: String(form.get("nisja")), destinacioni: String(form.get("destinacioni")), data: String(form.get("data")), ora: String(form.get("ora")), vendtakimi: String(form.get("vendtakimi")), vende: Number(form.get("vende")) };
    if (!navigator.onLine) {
      const next = [...queue, draft]; localStorage.setItem(STORAGE, JSON.stringify(next)); setQueue(next); setMessage("Drafti ruhet në këtë pajisje dhe do të dërgohet kur të kthehet interneti. Ende nuk është publikuar."); formElement.reset(); setBusy(false); return;
    }
    setBusy(true);
    try {
      const response = await sendTrip(draft); const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Udhëtimi nuk u publikua.");
      setMessage("Udhëtimi u publikua."); formElement.reset(); router.refresh();
    } catch (cause) {
      if (!navigator.onLine || (cause instanceof TypeError)) {
        const next = [...queue, draft]; localStorage.setItem(STORAGE, JSON.stringify(next)); setQueue(next);
        setMessage("Lidhja u ndërpre. Drafti u ruajt në këtë pajisje dhe pret sinkronizimin.");
      } else setMessage(cause instanceof Error ? cause.message : "Udhëtimi nuk u publikua.");
    } finally { setBusy(false); }
  }

  return <form className="driver-form" onSubmit={(event) => void submit(event)}>
    <h2>Publiko udhëtim</h2>
    <label htmlFor="nisja">Nisja</label><input id="nisja" name="nisja" required minLength={2} maxLength={100} placeholder="p.sh. Prishtinë" />
    <label htmlFor="destinacioni">Destinacioni</label><input id="destinacioni" name="destinacioni" required minLength={2} maxLength={100} defaultValue="Kolegji AAB" />
    <label htmlFor="data">Data</label><input id="data" name="data" type="date" required defaultValue={new Date().toLocaleDateString("sv-SE")} />
    <label htmlFor="ora">Ora</label><input id="ora" name="ora" type="time" required />
    <label htmlFor="vendtakimi">Pika e takimit</label><input id="vendtakimi" name="vendtakimi" required minLength={2} maxLength={140} />
    <label htmlFor="vende">Vende të lira</label><input id="vende" name="vende" type="number" min="1" max="8" required defaultValue="1" />
    <button className="action action--secondary" disabled={busy}>{busy ? "Po ruhet…" : "Publiko udhëtimin"}</button>
    <p role="status">{message || (queue.length ? `${queue.length} draft(e) presin internetin.` : "")}</p>
  </form>;
}
