import type { ContractPrice, Promo } from "@/lib/trade-pricing";
import type { AuditRow, BillingDoc, Firm, TradeQuote } from "@/lib/trade-store";

export type OfficeAccount = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  role: string;
  companyId: string;
  companyRole: string;
  staffRole: string;
  statusReason: string;
  statusAt: string;
  statusBy: string;
};

export type OfficeOrder = {
  id: string;
  createdAt: string;
  companyId: string;
  companyName: string;
  pib: string;
  channel: "sajt" | "portal" | "ponuda" | "rucno";
  net: number;
  vat: number;
  gross: number;
  orderStatus: string;
  paymentStatus: string;
  fulfillment: string;
  items: { name: string; sku: string; qty: number; lineNet: number }[];
  customerRef: string;
  note: string;
  contact: string;
};

export type OfficeInquiry = {
  id: string;
  createdAt: string;
  company: string;
  name: string;
  email: string;
  phone: string;
  product: string;
  quantity: string;
  message: string;
  companyId: string;
};

export type OfficeData = {
  locale: "sr" | "en";
  section: string;
  companyId: string;
  filter: string;
  focus: string;
  firms: Firm[];
  accounts: OfficeAccount[];
  orders: OfficeOrder[];
  quotes: TradeQuote[];
  documents: BillingDoc[];
  inquiries: OfficeInquiry[];
  contracts: ContractPrice[];
  promos: Promo[];
  audit: AuditRow[];
  notice: string;
  pages: { href: string; title: string }[];
};

export const channelLabel: Record<OfficeOrder["channel"], string> = {
  sajt: "Javni sajt",
  portal: "Portal",
  ponuda: "Iz ponude",
  rucno: "Ručno",
};

export const billingLabel: Record<BillingDoc["status"], string> = {
  draft: "Nacrt",
  review: "Na odobrenju",
  approved: "Odobreno",
  returned: "Vraćeno na doradu",
};

export const payLabel: Record<BillingDoc["payStatus"], string> = {
  unpaid: "Neplaćeno",
  partial: "Delimično plaćeno",
  paid: "Plaćeno",
};
