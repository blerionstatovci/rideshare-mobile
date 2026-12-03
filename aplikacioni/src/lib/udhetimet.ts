import "server-only";

import { getSql } from "./db";

export type Udhetim = {
  id: string;
  nisja: string;
  destinacioni: string;
  data: string;
  ora: string;
  vendtakimi: string;
  shoferi: string;
  vende: number;
};

export type GjendjaUdhetimit = {
  udhetim: Udhetim;
  kerkesaIme: { id: string; statusi: "ne_pritje" | "pranuar" | "refuzuar" } | null;
  kerkesat: { id: string; udhetari: string; statusi: "ne_pritje" | "pranuar" | "refuzuar" }[];
  roli: "udhetar" | "shofer";
  pronar?: boolean;
};

export async function lexoUdhetimet(): Promise<Udhetim[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, nisja, destinacioni, data::TEXT AS data, ora, vendtakimi, shoferi, vende
    FROM udhetimet
    ORDER BY id
  `;

  return rows as Udhetim[];
}

export async function gjejUdhetimin(
  id: string,
): Promise<Udhetim | undefined> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, nisja, destinacioni, data::TEXT AS data, ora, vendtakimi, shoferi, vende
    FROM udhetimet
    WHERE id = ${id}
  `;

  return rows[0] as Udhetim | undefined;
}
