import { ndryshoRolin } from "@/lib/lejet";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch {
    return Response.json({ error: "Zgjedhja e rolit nuk u lexua." }, { status: 400 });
  }
  const roli = body && typeof body === "object" && "roli" in body ? String(body.roli) : "";
  try {
    const result = await ndryshoRolin(roli);
    return Response.json("error" in result ? { error: result.error } : result, { status: result.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Roli nuk u ruajt. Provo sërish kur të kesh internet." }, { status: 503 });
  }
}
