import { krijoUdhetim } from "@/lib/lejet";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid");
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Të dhënat e udhëtimit nuk u lexuan." }, { status: 400 });
  }
  const text = (key: string) => typeof body[key] === "string" ? body[key] as string : "";
  const seats = typeof body.vende === "number" ? body.vende : Number(body.vende);
  try {
    const result = await krijoUdhetim({ id: text("id") || undefined, nisja: text("nisja"), destinacioni: text("destinacioni"), data: text("data"), ora: text("ora"), vendtakimi: text("vendtakimi"), vende: seats });
    return Response.json("error" in result ? { error: result.error } : result, { status: result.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Udhëtimi nuk u ruajt. Kontrollo lidhjen dhe provo sërish." }, { status: 503 });
  }
}
