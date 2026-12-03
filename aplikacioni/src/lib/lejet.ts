import "server-only";

import { getServerSession } from "next-auth";

import { authOptions } from "./auth";
import { getSql } from "./db";

type Profil = {
  id: string;
  emri: string;
  roli: "udhetar" | "shofer";
};

export async function profiliIm(): Promise<Profil | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;

  if (!id || !/^\d+$/.test(id)) return null;

  const sql = getSql();
  const emri = session.user?.name ?? "Student";

  // Hyrja e parë krijon vetëm një udhëtar; roli caktohet në SQL.
  await sql`
    INSERT INTO profilet (github_id, emri)
    VALUES (${id}, ${emri})
    ON CONFLICT (github_id) DO NOTHING
  `;

  const rows = await sql`
    SELECT github_id AS id, emri, roli
    FROM profilet
    WHERE github_id = ${id}
  `;

  return (rows[0] as Profil | undefined) ?? null;
}

export async function ndryshoOren(id: string, ora: string) {
  const profili = await profiliIm();

  if (!profili) return "hyr";
  if (profili.roli !== "shofer") return "ndaluar";
  if (!/^[123]$/.test(id) || !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(ora)) {
    return "fushe";
  }

  const sql = getSql();
  const rows = await sql`
    UPDATE udhetimet
    SET ora = ${ora}
    WHERE id = ${id}
      AND shofer_id = ${profili.id}
      AND EXISTS (
        SELECT 1 FROM profilet
        WHERE github_id = ${profili.id} AND roli = 'shofer'
      )
    RETURNING id
  `;

  return rows.length === 1 ? "ruajtur" : "ndaluar";
}

export async function ndryshoRolin(roli: string) {
  const profili = await profiliIm();
  if (!profili) return { status: 401, error: "Hyr me GitHub para se ta zgjedhësh rolin." };
  if (roli !== "udhetar" && roli !== "shofer") return { status: 400, error: "Zgjedh udhëtar ose shofer." };
  const sql = getSql();
  const rows = await sql`
    UPDATE profilet SET roli = ${roli}
    WHERE github_id = ${profili.id}
      AND (${roli} = 'shofer' OR NOT EXISTS (
        SELECT 1 FROM udhetimet WHERE shofer_id = ${profili.id}
      ))
    RETURNING github_id
  `;
  if (!rows.length) return { status: 409, error: "Nuk mund ta ndryshosh rolin sa kohë ke udhëtime të publikuara." };
  return { status: 200, role: roli };
}

export async function krijoUdhetim(input: {
  id?: string; nisja: string; destinacioni: string; data: string; ora: string;
  vendtakimi: string; vende: number;
}) {
  const profili = await profiliIm();
  if (!profili) return { status: 401, error: "Hyr me GitHub para se të publikosh udhëtim." };
  if (profili.roli !== "shofer") return { status: 403, error: "Zgjedh rolin shofer për të publikuar udhëtim." };
  const clean = (value: string) => value.trim();
  const nisja = clean(input.nisja), destinacioni = clean(input.destinacioni), vendtakimi = clean(input.vendtakimi);
  if (nisja.length < 2 || nisja.length > 100 || destinacioni.length < 2 || destinacioni.length > 100 || vendtakimi.length < 2 || vendtakimi.length > 140 || !/^\d{4}-\d{2}-\d{2}$/.test(input.data) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.ora) || !Number.isInteger(input.vende) || input.vende < 1 || input.vende > 8) {
    return { status: 400, error: "Kontrollo nisjen, destinacionin, datën, orën dhe 1–8 vendet e lira." };
  }
  const date = new Date(`${input.data}T00:00:00.000Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== input.data) return { status: 400, error: "Data nuk është e vlefshme." };
  const id = input.id ?? crypto.randomUUID();
  if (!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(id)) return { status: 400, error: "ID e udhëtimit nuk është e vlefshme." };
  const sql = getSql();
  const rows = await sql`
    INSERT INTO udhetimet (id, nisja, destinacioni, data, ora, vendtakimi, shoferi, vende, shofer_id)
    SELECT ${id}, ${nisja}, ${destinacioni}, ${input.data}::DATE, ${input.ora}, ${vendtakimi}, ${profili.emri}, ${input.vende}, ${profili.id}
    WHERE EXISTS (SELECT 1 FROM profilet WHERE github_id = ${profili.id} AND roli = 'shofer')
    ON CONFLICT (id) DO NOTHING
    RETURNING id
  `;
  if (rows.length) return { status: 201, id };
  const existing = await sql`SELECT id FROM udhetimet WHERE id = ${id} AND shofer_id = ${profili.id}`;
  if (existing.length) return { status: 200, id };
  return { status: 403, error: "Vetëm shoferi mund të publikojë udhëtim." };
}
