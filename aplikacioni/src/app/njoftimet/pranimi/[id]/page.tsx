import { redirect, notFound } from "next/navigation";
import { shenoNjoftiminEShoferitLexuar } from "@/lib/kerkesat";
import { getSql } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HapNjoftiminEShoferit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) redirect("/api/auth/signin");
  const sql = getSql();
  const rows = await sql`SELECT u.id AS udhetim_id FROM njoftime_shoferi n
    JOIN udhetimet_kerkesat k ON k.id = n.kerkesa_id
    JOIN udhetimet u ON u.id = k.udhetim_id
    WHERE n.id = ${id} AND n.shofer_id = ${userId}`;
  if (!rows.length) notFound();
  await shenoNjoftiminEShoferitLexuar(id);
  redirect(`/udhetimi/${rows[0].udhetim_id}`);
}
