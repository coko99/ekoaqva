import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { pagePath } from "@/lib/paths";
import { lines, news } from "@/lib/catalog";
import type { OfficeData, OfficeOrder } from "@/lib/office-types";
import { listInquiries, listOrders, listUsers, saveOrder, type OrderRecord } from "@/lib/store";
import {
  catalogDocuments,
  ensurePendingFirm,
  firmForUser,
  listAudit,
  listContracts,
  listDocuments,
  listFirms,
  listPromos,
  listTradeOrders,
  readSiteNotice,
  refreshQuotes,
  type Firm,
} from "@/lib/trade-store";
import type { Locale } from "@/lib/types";
import { PortalScreen } from "@/components/portal-screen";
import { OfficeDesk } from "@/components/office-desk";
import { TradeDesk } from "@/components/trade-desk";

export async function CustomerPortal({
  locale,
  section,
  repeatId,
}: {
  locale: Locale;
  section: string;
  repeatId: string;
}) {
  const user = await currentUser();
  if (!user || user.role !== "b2b") return <PortalScreen locale={locale} />;
  if (user.status !== "active") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold">Nalog čeka odobrenje</h1>
        <p className="mt-3 text-ink/80">Eko Aqua još nije dodelila cenovnik. Kada nalog postane aktivan, ovde će biti cene vaše firme.</p>
      </div>
    );
  }
  const firm = firmForUser(user);
  if (!firm || firm.status !== "active") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold">{firm?.status === "suspended" ? "Pristup firme je zaustavljen" : "Firma još nije aktivna"}</h1>
        <p className="mt-3 text-ink/80">{firm?.status === "suspended" ? "Eko Aqua je privremeno zaustavila pristup. Porudžbine i dokumenti ostaju sačuvani." : "Prodaja treba da odobri firmu i dodeli grupu cenovnika."}</p>
      </div>
    );
  }
  const companyId = user.companyId || firm.id;
  const colleagues = listUsers()
    .filter((account) => account.companyId === companyId || account.pib === firm.pib)
    .map((account) => ({ name: account.name, email: account.email, role: account.companyRole || "administrator", status: account.status }));
  return (
    <TradeDesk
      data={{
        locale,
        section,
        repeatId,
        user: { name: user.name, email: user.email, phone: user.phone, companyRole: user.companyRole || "administrator" },
        firm,
        colleagues,
        contracts: listContracts(),
        promos: listPromos(),
        orders: listTradeOrders().filter((order) => order.companyId === firm.id),
        quotes: refreshQuotes().filter((quote) => quote.companyId === firm.id),
        docs: catalogDocuments(),
        billing: listDocuments().filter((doc) => doc.companyId === firm.id && doc.status === "approved" && doc.showToCustomer),
      }}
    />
  );
}

function retailSample() {
  if (listOrders().some((order) => order.id === "WEB-1008")) return;
  const sample: OrderRecord = {
    id: "WEB-1008",
    token: "demo-web",
    createdAt: "2026-09-12T10:00:00.000Z",
    locale: "sr",
    items: [{ sku: "dezanol-02", name: "Dezanol Plus 0,2 l sa raspršivačem", qty: 6, price: 216 }],
    goodsTotal: 1296,
    delivery: "courier",
    payment: "proforma",
    customer: {
      name: "Recepcija",
      email: "portal@hotel-moskva.example",
      phone: "0112223344",
      company: "Hotel Moskva (probni nalog)",
      pib: "100000001",
      address: "Balkanska 1",
      city: "Beograd",
      postal: "11000",
      note: "Kupovina sa javnog sajta.",
    },
    channel: "shop",
  };
  saveOrder(sample);
}

function officeOrders(firms: Firm[]): OfficeOrder[] {
  const trade = listTradeOrders().map((order) => {
    const firm = firms.find((item) => item.id === order.companyId);
    return {
      id: order.id,
      createdAt: order.createdAt,
      companyId: order.companyId,
      companyName: firm?.name || order.companyId,
      pib: firm?.pib || "",
      channel: order.channel === "manual" ? "rucno" as const : order.channel === "quote" ? "ponuda" as const : "portal" as const,
      net: order.net,
      vat: order.vat,
      gross: order.gross,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      fulfillment: order.fulfillment,
      items: order.items.map((item) => ({ name: item.name, sku: item.sku, qty: item.qty, lineNet: item.lineNet })),
      customerRef: order.customerRef,
      note: order.note,
      contact: `${order.contactName} ${order.contactPhone}`,
    };
  });
  const shop = listOrders().map((order) => {
    const firm = firms.find((item) => item.pib && item.pib === order.customer.pib) || firms.find((item) => item.name === order.customer.company);
    const gross = order.goodsTotal;
    const net = Math.round(gross / 1.2);
    return {
      id: order.id,
      createdAt: order.createdAt,
      companyId: firm?.id || "",
      companyName: order.customer.company || order.customer.name,
      pib: order.customer.pib,
      channel: "sajt" as const,
      net,
      vat: gross - net,
      gross,
      orderStatus: "confirmed",
      paymentStatus: order.payment === "cod" ? "unpaid" : "invoiced",
      fulfillment: "new",
      items: order.items.map((item) => ({ name: item.name, sku: item.sku, qty: item.qty, lineNet: Math.round((item.price * item.qty) / 1.2) })),
      customerRef: "",
      note: order.customer.note,
      contact: `${order.customer.name} ${order.customer.phone}`,
    };
  });
  return [...trade, ...shop].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function SalesPortal({
  locale,
  section,
  companyId = "",
  filter = "",
  focus = "",
}: {
  locale: Locale;
  section: string;
  companyId?: string;
  filter?: string;
  focus?: string;
}) {
  const user = await currentUser();
  if (user?.role === "b2b") redirect(pagePath(locale, "portal"));
  if (!user || user.role !== "admin") redirect(pagePath(locale, "adminLogin"));
  for (const account of listUsers()) {
    if (account.role === "b2b" && !account.companyId) ensurePendingFirm(account);
  }
  retailSample();
  const firms = listFirms();
  const data: OfficeData = {
    locale,
    section,
    companyId,
    filter,
    focus,
    firms,
    accounts: listUsers().map((account) => ({
      id: account.id,
      name: account.name,
      email: account.email,
      phone: account.phone,
      status: account.status,
      role: account.role,
      companyId: account.companyId || "",
      companyRole: account.companyRole || "",
      staffRole: account.staffRole || (account.role === "admin" ? "glavni" : ""),
      statusReason: account.statusReason || "",
      statusAt: account.statusAt || "",
      statusBy: account.statusBy || "",
    })),
    orders: officeOrders(firms),
    quotes: refreshQuotes(),
    documents: listDocuments(),
    inquiries: listInquiries().map((item) => ({
      id: item.id,
      createdAt: item.createdAt,
      company: item.company,
      name: item.name,
      email: item.email,
      phone: item.phone,
      product: item.product,
      quantity: item.quantity,
      message: item.message,
      companyId: firms.find((firm) => firm.name === item.company || firm.pib === item.company)?.id || "",
    })),
    contracts: listContracts(),
    promos: listPromos(),
    audit: listAudit().slice(-80),
    notice: readSiteNotice().text,
    pages: [
      { href: "/", title: "Početna" },
      { href: "/prodavnica/", title: "Prodavnica" },
      { href: "/portal/", title: "B2B portal" },
      ...lines.map((line) => ({ href: `/${line.id === "difuzor" ? "dezinfekcioni-difuzor" : line.id}/`, title: line.name })),
      ...news.map((item) => ({ href: `/vesti/${item.slug}/`, title: item.title.sr })),
    ],
  };
  return <OfficeDesk data={data} />;
}
