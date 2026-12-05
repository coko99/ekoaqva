import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { firmById, firmForUser, listDocuments, listQuotes, quotePdfLines, simplePdf } from "@/lib/trade-store";

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Prijavite se." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id") || "";
  const document = listDocuments().find((item) => item.id === id);
  if (document) {
    const firm = user.role === "admin" ? firmById(document.companyId) : firmForUser(user);
    if (!firm || firm.id !== document.companyId) return NextResponse.json({ error: "Nema pristupa." }, { status: 403 });
    if (user.role !== "admin" && !(document.status === "approved" && document.showToCustomer)) {
      return NextResponse.json({ error: "Dokument još nije odobren za prikaz." }, { status: 403 });
    }
    const filename = document.number.replace(/[^A-Za-z0-9._-]+/g, "-").slice(0, 80) || "dokument";
    const pdf = simplePdf([
      `Eko Aqua System`,
      `${document.kind} ${document.number}`,
      firm.name,
      `PIB ${firm.pib}`,
      document.orderId ? `Porudzbina ${document.orderId}` : "",
      `Status ${document.status}`,
      `Placanje ${document.payStatus}`,
      `Bez PDV-a ${document.net} RSD`,
      `PDV ${document.vat} RSD`,
      `Ukupno ${document.gross} RSD`,
      document.note,
    ].filter(Boolean));
    return new NextResponse(new Uint8Array(pdf), {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${filename}.pdf"` },
    });
  }
  const quote = listQuotes().find((item) => item.id === id);
  if (!quote) return NextResponse.json({ error: "Ponuda nije pronađena." }, { status: 404 });
  const firm = user.role === "admin" ? firmById(quote.companyId) : firmForUser(user);
  if (!firm || firm.id !== quote.companyId) return NextResponse.json({ error: "Nema pristupa." }, { status: 403 });
  if (quote.status === "new" || quote.status === "preparing") {
    return NextResponse.json({ error: "Ponuda još nije poslata." }, { status: 400 });
  }
  const pdf = simplePdf(quotePdfLines(quote, firm));
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${quote.id}.pdf"`,
    },
  });
}
