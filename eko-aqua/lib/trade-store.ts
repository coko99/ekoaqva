import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";
import { hashPassword } from "./auth";
import { company as house } from "./catalog";
import { documents } from "./catalog";
import { listUsers, newId, saveMail, saveUser, type CompanyRole, type StaffRole, type UserRecord } from "./store";
import {
  dayStamp,
  groups,
  priceLines,
  seedContracts,
  seedPromos,
  skuByCode,
  tradeSkus,
  type CompanyPriceContext,
  type ContractPrice,
  type CustomerGroup,
  type PricedLine,
  type Promo,
} from "./trade-pricing";

export type Location = {
  id: string;
  label: string;
  address: string;
  city: string;
  postal: string;
};

export type Firm = {
  id: string;
  name: string;
  pib: string;
  group: CustomerGroup;
  status: "active" | "pending" | "suspended";
  salesRep: string;
  notes: string;
  locations: Location[];
  favorites: string[];
  createdAt: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  statusReason?: string;
  statusAt?: string;
  statusBy?: string;
};

export type TradeOrder = {
  id: string;
  companyId: string;
  userId: string;
  channel: "portal" | "quote" | "manual";
  quoteId: string;
  createdAt: string;
  items: PricedLine[];
  net: number;
  vat: number;
  gross: number;
  delivery: "courier" | "pickup";
  locationId: string;
  contactName: string;
  contactPhone: string;
  customerRef: string;
  note: string;
  orderStatus: "confirmed" | "processing" | "done" | "cancelled";
  paymentStatus: "unpaid" | "invoiced" | "paid";
  fulfillment: "new" | "processing" | "shipped" | "delivered" | "cancelled";
  tracking: string;
  internalNote: string;
};

export type QuoteStatus = "new" | "preparing" | "sent" | "accepted" | "rejected" | "expired" | "change";

export type TradeQuote = {
  id: string;
  companyId: string;
  userId: string;
  status: QuoteStatus;
  createdAt: string;
  sentAt: string;
  validUntil: string;
  decidedAt: string;
  locationId: string;
  note: string;
  deliveryTerms: string;
  items: { sku: string; name: string; qty: number; unitNet: number }[];
  orderId: string;
};

export type AuditRow = {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
  companyId?: string;
};

export type BillingStatus = "draft" | "review" | "approved" | "returned";
export type BillingPay = "unpaid" | "partial" | "paid";

export type BillingDoc = {
  id: string;
  companyId: string;
  orderId: string;
  kind: "faktura" | "predracun" | "otpremnica";
  number: string;
  createdAt: string;
  status: BillingStatus;
  payStatus: BillingPay;
  net: number;
  vat: number;
  gross: number;
  paid: number;
  showToCustomer: boolean;
  reviewer: string;
  reviewedAt: string;
  returnReason: string;
  note: string;
};

export type SiteNotice = { text: string; updatedAt: string; updatedBy: string };

const dir = path.join(process.cwd(), "data");

function readJson<T>(name: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")) as T;
  } catch {
    return fallback;
  }
}

function writeJson(name: string, data: unknown) {
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, name);
  fs.writeFileSync(`${target}.tmp`, JSON.stringify(data, null, 2));
  fs.renameSync(`${target}.tmp`, target);
}

const seedFirms: Firm[] = [
  {
    id: "firma-moskva",
    name: "Hotel Moskva (probni nalog)",
    pib: "100000001",
    group: "ugostiteljstvo",
    status: "active",
    salesRep: "Dr Mića Rangelov",
    notes: "Redovna nabavka Dezanol Plus za sobe i kuhinju.",
    locations: [
      { id: "lok-beograd", label: "Hotel, Beograd", address: "Balkanska 1", city: "Beograd", postal: "11000" },
      { id: "lok-magacin", label: "Magacin", address: "Balkanska 1, magacin", city: "Beograd", postal: "11000" },
    ],
    favorites: ["dezanol-02", "dezanol-05"],
    createdAt: "2026-01-15T08:00:00.000Z",
    contactName: "Nabavka",
    contactEmail: "portal@hotel-moskva.example",
    contactPhone: "0112223344",
  },
];

function seedOrder(): TradeOrder {
  const priced = priceLines(
    { id: "firma-moskva", group: "ugostiteljstvo" },
    [
      { sku: "dezanol-02", qty: 24 },
      { sku: "dezanol-05", qty: 12 },
    ],
    seedContracts,
    seedPromos,
    "2026-10-20",
  );
  return {
    id: "POR-1008",
    companyId: "firma-moskva",
    userId: "USR-B2BDEMO",
    channel: "portal",
    quoteId: "",
    createdAt: "2026-10-20T09:00:00.000Z",
    items: priced.lines,
    net: priced.net,
    vat: priced.vat,
    gross: priced.gross,
    delivery: "courier",
    locationId: "lok-beograd",
    contactName: "Nabavka",
    contactPhone: "0112223344",
    customerRef: "NAR-4481",
    note: "Redovna mesečna nabavka.",
    orderStatus: "done",
    paymentStatus: "paid",
    fulfillment: "delivered",
    tracking: "",
    internalNote: "",
  };
}

function seedQuote(): TradeQuote {
  return {
    id: "PON-204",
    companyId: "firma-moskva",
    userId: "USR-B2BDEMO",
    status: "new",
    createdAt: "2026-11-24T10:00:00.000Z",
    sentAt: "",
    validUntil: "",
    decidedAt: "",
    locationId: "lok-beograd",
    note: "Aquaenzym za kuhinju, oko 20 l mesečno. Treba predlog doziranja.",
    deliveryTerms: "",
    items: [{ sku: "aquaenzym", name: "Aquaenzym, enzimski preparat", qty: 4, unitNet: 0 }],
    orderId: "",
  };
}

export function listFirms() {
  const stored = readJson<Firm[] | null>("trade-firms.json", null);
  if (stored && stored.length > 0) return stored;
  writeJson("trade-firms.json", seedFirms);
  return seedFirms.map((firm) => ({ ...firm, locations: firm.locations.map((row) => ({ ...row })) }));
}

export function saveFirms(firms: Firm[]) {
  writeJson("trade-firms.json", firms);
}

export function listTradeOrders() {
  const stored = readJson<TradeOrder[] | null>("trade-orders.json", null);
  if (stored) return stored;
  const seed = [seedOrder()];
  writeJson("trade-orders.json", seed);
  return seed;
}

export function saveTradeOrders(orders: TradeOrder[]) {
  writeJson("trade-orders.json", orders);
}

export function listQuotes() {
  const stored = readJson<TradeQuote[] | null>("trade-quotes.json", null);
  if (stored) return stored;
  const seed = [seedQuote()];
  writeJson("trade-quotes.json", seed);
  return seed;
}

export function refreshQuotes() {
  const quotes = listQuotes();
  const day = dayStamp();
  let changed = false;
  for (const quote of quotes) {
    if ((quote.status === "sent" || quote.status === "change") && quote.validUntil && quote.validUntil < day) {
      quote.status = "expired";
      changed = true;
    }
  }
  if (changed) saveQuotes(quotes);
  return quotes;
}

export function saveQuotes(quotes: TradeQuote[]) {
  writeJson("trade-quotes.json", quotes);
}

export function listContracts() {
  const extra = readJson<ContractPrice[]>("trade-contracts.json", []);
  const ids = new Set(extra.map((row) => row.id));
  return [...seedContracts.filter((row) => !ids.has(row.id)), ...extra];
}

export function saveExtraContracts(rows: ContractPrice[]) {
  writeJson("trade-contracts.json", rows);
}

export function listPromos() {
  const extra = readJson<Promo[]>("trade-promos.json", []);
  const ids = new Set(extra.map((row) => row.id));
  return [...seedPromos.filter((row) => !ids.has(row.id)), ...extra];
}

export function saveExtraPromos(rows: Promo[]) {
  writeJson("trade-promos.json", rows);
}

export function listAudit() {
  return readJson<AuditRow[]>("trade-audit.json", []);
}

export function audit(actor: string, action: string, target: string, detail: string, companyId = "") {
  const rows = listAudit();
  rows.push({ id: newId("AUD"), at: new Date().toISOString(), actor, action, target, detail, companyId });
  writeJson("trade-audit.json", rows);
}

const seedDocuments: BillingDoc[] = [
  {
    id: "FA-1042",
    companyId: "firma-moskva",
    orderId: "POR-1008",
    kind: "faktura",
    number: "FA-1042",
    createdAt: "2026-10-21T08:00:00.000Z",
    status: "approved",
    payStatus: "paid",
    net: 6264,
    vat: 1253,
    gross: 7517,
    paid: 7517,
    showToCustomer: true,
    reviewer: "Administracija",
    reviewedAt: "2026-10-21T09:00:00.000Z",
    returnReason: "",
    note: "Redovna oktobarska nabavka.",
  },
  {
    id: "FA-1108",
    companyId: "firma-moskva",
    orderId: "POR-CE8855",
    kind: "faktura",
    number: "FA-1108",
    createdAt: "2026-11-25T09:30:00.000Z",
    status: "review",
    payStatus: "unpaid",
    net: 8800,
    vat: 1760,
    gross: 10560,
    paid: 0,
    showToCustomer: false,
    reviewer: "",
    reviewedAt: "",
    returnReason: "",
    note: "Čeka internu proveru pre slanja kupcu.",
  },
  {
    id: "PR-204",
    companyId: "firma-moskva",
    orderId: "",
    kind: "predracun",
    number: "PR-204",
    createdAt: "2026-11-24T11:00:00.000Z",
    status: "draft",
    payStatus: "unpaid",
    net: 8800,
    vat: 1760,
    gross: 10560,
    paid: 0,
    showToCustomer: false,
    reviewer: "",
    reviewedAt: "",
    returnReason: "",
    note: "Nacrt predračuna za Aquaenzym.",
  },
];

export function listDocuments() {
  const stored = readJson<BillingDoc[] | null>("trade-documents.json", null);
  if (stored) return stored;
  writeJson("trade-documents.json", seedDocuments);
  return seedDocuments.map((doc) => ({ ...doc }));
}

export function saveDocuments(docs: BillingDoc[]) {
  writeJson("trade-documents.json", docs);
}

export function readSiteNotice(): SiteNotice {
  return readJson<SiteNotice>("site-notice.json", { text: "", updatedAt: "", updatedBy: "" });
}

export function saveSiteNotice(notice: SiteNotice) {
  writeJson("site-notice.json", notice);
}

export function firmById(id: string) {
  return listFirms().find((firm) => firm.id === id) ?? null;
}

export function firmForUser(user: UserRecord) {
  const firms = listFirms();
  if (user.companyId) return firms.find((firm) => firm.id === user.companyId) ?? null;
  return firms.find((firm) => firm.pib === user.pib || firm.name === user.company) ?? null;
}

export function contextFor(firm: Firm): CompanyPriceContext {
  return { id: firm.id, group: firm.group };
}

export function priceForFirm(firm: Firm, rows: { sku: string; qty: number }[], day = dayStamp()) {
  return priceLines(contextFor(firm), rows, listContracts(), listPromos(), day);
}

export function canOrder(role: CompanyRole | undefined) {
  return role === "administrator" || role === "nabavka" || role === undefined;
}

export function notify(to: string, subject: string, text: string, kind: string) {
  saveMail({ id: newId("MAIL"), createdAt: new Date().toISOString(), to, subject, text, kind });
}

export function quotePdfLines(quote: TradeQuote, firm: Firm) {
  const items = quote.items.map((item) => {
    const net = item.unitNet * item.qty;
    const vat = Math.round(net * 0.2);
    return `${item.qty} × ${item.name} — ${item.unitNet} RSD neto — ${net + vat} RSD sa PDV`;
  });
  const net = quote.items.reduce((sum, item) => sum + item.unitNet * item.qty, 0);
  const vat = Math.round(net * 0.2);
  return [
    house.legalName,
    `${house.street}, ${house.city}`,
    `Ponuda ${quote.id}`,
    `Firma: ${firm.name}, PIB ${firm.pib}`,
    `Važi do: ${quote.validUntil || "—"}`,
    quote.deliveryTerms ? `Isporuka: ${quote.deliveryTerms}` : "",
    ...items,
    `Bez PDV-a: ${net} RSD`,
    `PDV 20%: ${vat} RSD`,
    `Ukupno: ${net + vat} RSD`,
    quote.note ? `Napomena: ${quote.note}` : "",
  ].filter(Boolean);
}

export function simplePdf(lines: string[]) {
  const text = lines.join("\n").replace(/[^\x09\x0a\x0d\x20-\x7e]/g, (char) => {
    const map: Record<string, string> = { č: "c", ć: "c", ž: "z", š: "s", đ: "dj", Č: "C", Ć: "C", Ž: "Z", Š: "S", Đ: "Dj" };
    return map[char] ?? "?";
  });
  const escaped = text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const content = `BT /F1 11 Tf 48 800 Td 14 TL (${escaped.split("\n").join(") ' T* (")}) Tj ET`;
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Count 1 /Kids [3 0 R] >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${content.length} >> stream\n${content}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];
  let body = "%PDF-1.4\n";
  const offsets = [0];
  for (const object of objects) {
    offsets.push(body.length);
    body += `${object}\n`;
  }
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index < offsets.length; index += 1) {
    body += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(body, "utf8");
}

export function catalogDocuments() {
  return documents.map((doc) => ({
    id: doc.id,
    lineId: doc.lineId,
    title: doc.title.sr,
    kind: doc.kind.sr,
    href: doc.href,
  }));
}

export function groupName(group: CustomerGroup) {
  return groups[group].name;
}

export function tradeItem(sku: string) {
  return skuByCode(sku) ?? tradeSkus[0];
}

export function ensurePendingFirm(user: UserRecord) {
  const firms = listFirms();
  const existing = firms.find((firm) => firm.pib === user.pib);
  if (existing) {
    if (!user.companyId) {
      user.companyId = existing.id;
      user.companyRole = user.companyRole || "administrator";
      saveUser(user);
    }
    return existing;
  }
  const firm: Firm = {
    id: newId("FIR"),
    name: user.company,
    pib: user.pib,
    group: "standard",
    status: "pending",
    salesRep: "",
    notes: "",
    locations: [],
    favorites: [],
    createdAt: new Date().toISOString(),
  };
  firms.push(firm);
  saveFirms(firms);
  user.companyId = firm.id;
  user.companyRole = "administrator" satisfies CompanyRole;
  saveUser(user);
  return firm;
}

export function issueInvite(input: {
  email: string;
  name: string;
  phone: string;
  company?: Firm | null;
  companyRole?: CompanyRole;
  staffRole?: StaffRole;
  actor: string;
}) {
  const email = input.email.toLowerCase();
  if (!email.includes("@") || input.name.trim().length < 2) return { error: "Proverite ime i email." };
  if (listUsers().some((item) => item.email === email)) return { error: "Email je već zauzet." };
  const token = randomBytes(18).toString("hex");
  const secret = hashPassword(randomBytes(24).toString("hex"));
  const expires = new Date(Date.now() + 7 * 86400000).toISOString();
  const user: UserRecord = {
    id: newId("USR"),
    email,
    name: input.name,
    role: input.staffRole ? "admin" : "b2b",
    status: "invited",
    passwordSalt: secret.salt,
    passwordHash: secret.hash,
    company: input.company?.name || "Eko Aqua System d.o.o.",
    pib: input.company?.pib || "",
    phone: input.phone,
    discountPercent: 0,
    createdAt: new Date().toISOString(),
    companyId: input.company?.id,
    companyRole: input.companyRole,
    staffRole: input.staffRole,
    inviteToken: token,
    inviteExpires: expires,
  };
  saveUser(user);
  const link = `/poziv/?token=${token}`;
  notify(
    email,
    input.staffRole ? "Pozivnica za Eko Aqua administraciju" : `Pozivnica za portal, ${input.company?.name || "Eko Aqua"}`,
    `Otvorite ${link} i postavite lozinku. Link važi 7 dana.`,
    "invite",
  );
  audit(input.actor, "pozivnica", email, input.staffRole || input.companyRole || "", input.company?.id || "");
  return { ok: true as const, id: user.id };
}

export function renewInvite(userId: string, actor: string) {
  const users = listUsers();
  const user = users.find((item) => item.id === userId);
  if (!user) return { error: "Korisnik nije pronađen." };
  const token = randomBytes(18).toString("hex");
  user.inviteToken = token;
  user.inviteExpires = new Date(Date.now() + 7 * 86400000).toISOString();
  saveUser(user);
  notify(user.email, "Nova pozivnica za Eko Aqua portal", `Otvorite /poziv/?token=${token} i postavite lozinku. Link važi 7 dana.`, "invite");
  audit(actor, "ponovna-pozivnica", user.email, "", user.companyId || "");
  return { ok: true as const };
}

export function claimInvite(token: string, password: string) {
  const user = listUsers().find((item) => item.inviteToken && item.inviteToken === token);
  if (!user) return { error: "Pozivnica nije pronađena." };
  if (user.inviteExpires && user.inviteExpires < new Date().toISOString()) return { error: "Pozivnica je istekla." };
  const firm = user.companyId ? firmById(user.companyId) : null;
  if (firm?.status === "suspended") return { error: "Firma je suspendovana. Pozivnica ne može da se aktivira." };
  const secret = hashPassword(password);
  user.passwordSalt = secret.salt;
  user.passwordHash = secret.hash;
  user.inviteToken = "";
  user.inviteExpires = "";
  user.status = firm && firm.status !== "active" ? "pending" : "active";
  user.statusAt = new Date().toISOString();
  user.statusBy = "pozivnica";
  saveUser(user);
  return { ok: true as const, email: user.email };
}
