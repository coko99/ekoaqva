import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { firmById, firmForUser, listTradeOrders } from "@/lib/trade-store";

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Prijavite se." }, { status: 401 });
  const requested = new URL(request.url).searchParams.get("companyId") || "";
  const firm = user.role === "admin" ? firmById(requested) : firmForUser(user);
  if (!firm) return NextResponse.json({ error: "Firma nije pronađena." }, { status: 404 });
  const rows = ["datum,porudzbina,lokacija,artikal,sifra,kolicina,jedinica,neto,pdv,sa_pdv,kanal"];
  for (const order of listTradeOrders().filter((item) => item.companyId === firm.id)) {
    const place = firm.locations.find((item) => item.id === order.locationId)?.label || "";
    for (const item of order.items) {
      rows.push(
        [order.createdAt.slice(0, 10), order.id, place, item.name, item.sku, item.qty, item.unit, item.lineNet, item.vat, item.lineGross, order.channel]
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(","),
      );
    }
  }
  return new NextResponse(rows.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="potrosnja.csv"',
    },
  });
}
