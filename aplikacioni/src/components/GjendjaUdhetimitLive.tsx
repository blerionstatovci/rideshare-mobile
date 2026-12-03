"use client";

import { useCallback, useEffect, useState } from "react";
import type { GjendjaUdhetimit } from "@/lib/udhetimet";

const OFFLINE_ACTIONS = "rideshare-offline-actions-v1";

export function GjendjaUdhetimitLive({ udhetimId, fillimi, hyrNe }: { udhetimId: string; fillimi: GjendjaUdhetimit; hyrNe: string }) {
  const [state, setState] = useState(fillimi);
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [queued, setQueued] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const actions = JSON.parse(localStorage.getItem(OFFLINE_ACTIONS) ?? "[]") as { path: string }[];
        setQueued(actions.filter((action) => action.path.includes(`/udhetimet/${udhetimId}/`) || action.path.includes(`/kerkesat/`)).map((action) => action.path));
      } catch { localStorage.removeItem(OFFLINE_ACTIONS); }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [udhetimId]);

  const lexo = useCallback(async () => {
    try {
      const response = await fetch(`/api/udhetimet/${udhetimId}/gjendja`, { cache: "no-store" });
      if (!response.ok) throw new Error("Leximi dështoi.");
      setState(await response.json() as GjendjaUdhetimit);
      setOffline(false);
      setError("");
    } catch {
      setOffline(true);
      setError("Nuk u lidhëm. Po ruajmë pamjen e fundit; veprimet që kërkojnë rrjet janë ndalur.");
    }
  }, [udhetimId]);

  useEffect(() => {
    const timer = window.setInterval(() => { void lexo(); }, 5000);
    const onOnline = () => { void lexo(); };
    window.addEventListener("online", onOnline);
    return () => { window.clearInterval(timer); window.removeEventListener("online", onOnline); };
  }, [lexo]);

  useEffect(() => {
    async function flush() {
      if (!navigator.onLine) return;
      let actions: { path: string; method: "POST" }[];
      try { actions = JSON.parse(localStorage.getItem(OFFLINE_ACTIONS) ?? "[]") as typeof actions; } catch { actions = []; }
      if (!actions.length) return;
      const remaining: typeof actions = [];
      let failedMessage = "";
      for (const action of actions) {
        try {
          const response = await fetch(action.path, { method: "POST", cache: "no-store" });
          if (!response.ok && (response.status >= 500 || response.status === 401)) remaining.push(action);
          else if (!response.ok) { const result = await response.json().catch(() => ({})); failedMessage = result.error ?? "Veprimi offline nuk u pranua nga serveri."; }
        } catch { remaining.push(action); }
      }
      localStorage.setItem(OFFLINE_ACTIONS, JSON.stringify(remaining));
      setQueued(remaining.map((action) => action.path));
      if (remaining.length !== actions.length) {
        await lexo();
        if (failedMessage) setError(failedMessage);
        else if (!remaining.length) setError("Veprimi offline u dërgua. Gjendja u lexua sërish nga serveri.");
      }
    }
    const online = () => { void flush(); };
    window.addEventListener("online", online); void flush();
    return () => window.removeEventListener("online", online);
  }, [lexo]);

  async function vepro(path: string, method: "POST") {
    setBusy(true); setError("");
    try {
      const response = await fetch(path, { method, cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Veprimi dështoi.");
      await lexo();
    } catch (cause) {
      if (!navigator.onLine || cause instanceof TypeError) {
        let actions: { path: string; method: "POST" }[] = [];
        try { actions = JSON.parse(localStorage.getItem(OFFLINE_ACTIONS) ?? "[]") as typeof actions; } catch { /* replace a damaged local queue */ }
        if (!actions.some((action) => action.path === path)) actions.push({ path, method });
        localStorage.setItem(OFFLINE_ACTIONS, JSON.stringify(actions)); setQueued(actions.map((action) => action.path));
        setError("Veprimi u ruajt në këtë pajisje dhe pret internetin. Vendimi nuk është konfirmuar ende.");
      } else setError(cause instanceof Error ? cause.message : "Veprimi dështoi.");
    } finally { setBusy(false); }
  }

  const request = state.kerkesaIme;
  const isDriver = state.roli === "shofer" && state.pronar;
  return <section className="detail-card live-state" aria-live="polite">
    <p className="kicker">Gjendje e sinkronizuar · çdo 5 sekonda</p>
    <div className="detail-grid">
      <div className="detail-item"><span>Vende të lira</span><strong>{state.udhetim.vende}</strong></div>
      <div className="detail-item"><span>Udhëtimi</span><strong>{state.udhetim.nisja} → {state.udhetim.destinacioni}</strong></div>
      <div className="detail-item"><span>Ora</span><strong>{state.udhetim.ora}</strong></div>
    </div>
    {state.roli === "udhetar" ? <div className="request-state">
      <p>Statusi i kërkesës: <strong>{request ? request.statusi === "pranuar" ? "U pranua" : request.statusi === "refuzuar" ? "U refuzua" : "Në pritje" : "Pa kërkesë"}</strong></p>
      {!request && state.udhetim.vende > 0 ? <button className="action action--primary" disabled={busy || queued.includes(`/api/udhetimet/${udhetimId}/kerkesat`)} onClick={() => void vepro(`/api/udhetimet/${udhetimId}/kerkesat`, "POST")}>{queued.includes(`/api/udhetimet/${udhetimId}/kerkesat`) ? "Kërkesa pret internetin" : "Kërko një vend"}</button> : null}
      {!request && state.udhetim.vende < 1 ? <p>Nuk ka vende të lira.</p> : null}
    </div> : isDriver ? <div className="request-state">
      <h2>Kërkesat e udhëtarëve</h2>
      {state.kerkesat.length ? state.kerkesat.map((item) => <div className="request-row" key={item.id}>
        <span>{item.udhetari} · <strong>{item.statusi === "pranuar" ? "U pranua" : item.statusi === "refuzuar" ? "U refuzua" : "Në pritje"}</strong></span>
        {item.statusi === "ne_pritje" ? <div><button className="action action--secondary" disabled={busy || state.udhetim.vende < 1 || queued.includes(`/api/kerkesat/${item.id}/prano`)} onClick={() => void vepro(`/api/kerkesat/${item.id}/prano`, "POST")}>{queued.includes(`/api/kerkesat/${item.id}/prano`) ? "Pranimi pret internetin" : "Prano"}</button> <button className="action action--secondary" disabled={busy || queued.includes(`/api/kerkesat/${item.id}/refuzo`)} onClick={() => void vepro(`/api/kerkesat/${item.id}/refuzo`, "POST")}>{queued.includes(`/api/kerkesat/${item.id}/refuzo`) ? "Refuzimi pret internetin" : "Refuzo"}</button></div> : null}
      </div>) : <p>Ende nuk ka kërkesa.</p>}
    </div> : <div className="request-state"><p>Vetëm udhëtari mund të kërkojë vend. Për të menaxhuar udhëtimin duhet të jesh shoferi pronar.</p></div>}
    <p className={offline ? "connection-status is-offline" : "connection-status"} role="status">{error || (offline ? "Po rilidhemi…" : "Gjendja u lexua nga serveri.")}</p>
    <p className="small">Kërkesat dhe pranimi ruhen në Neon. Rileximi automatik nuk ndryshon të dhënat.</p>
    {hyrNe ? <a href={hyrNe}>Hyr me GitHub për të aktivizuar kërkesat.</a> : null}
  </section>;
}
