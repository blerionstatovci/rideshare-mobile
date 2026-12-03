import { pranoKerkese } from "@/lib/kerkesat";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || BigInt(id) < BigInt("1") || BigInt(id) > BigInt("9223372036854775807")) {
    return Response.json({ error: "ID e pavlefshme." }, { status: 400 });
  }
  try {
    const result = await pranoKerkese(id);
    return Response.json("error" in result ? { error: result.error } : result.result, { status: result.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Pranimi nuk u ruajt. Kontrollo lidhjen dhe provo sërish." }, { status: 503 });
  }
}
