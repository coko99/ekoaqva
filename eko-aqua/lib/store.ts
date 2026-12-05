import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";
import { demoUsers } from "./demo-accounts";
import type { Locale } from "./types";

export type OrderRecord = {
  id: string;
  token: string;
  createdAt: string;
  locale: Locale;
  items: { sku: string; name: string; qty: number; price: number }[];
  goodsTotal: number;
  delivery: "courier" | "pickup";
  payment: "cod" | "proforma";
  customer: {
    name: string;
    email: string;
    phone: string;
    company: string;
    pib: string;
    address: string;
    city: string;
    postal: string;
    note: string;
  };
  channel?: "shop" | "b2b";
  userId?: string;
  discountPercent?: number;
};

export type InquiryRecord = {
  id: string;
  createdAt: string;
  locale: Locale;
  company: string;
  name: string;
  email: string;
  phone: string;
  product: string;
  quantity: string;
  message: string;
};

export type MailRecord = {
  id: string;
  createdAt: string;
  to: string;
  subject: string;
  text: string;
  kind: string;
};

export type UserRole = "admin" | "b2b";
export type UserStatus = "active" | "pending" | "suspended" | "invited";
export type CompanyRole = "administrator" | "nabavka" | "finansije" | "odobravalac";
export type StaffRole = "glavni" | "prodaja" | "finansije" | "sadrzaj";

export type UserRecord = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  passwordSalt: string;
  passwordHash: string;
  company: string;
  pib: string;
  phone: string;
  discountPercent: number;
  createdAt: string;
  companyId?: string;
  companyRole?: CompanyRole;
  staffRole?: StaffRole;
  inviteToken?: string;
  inviteExpires?: string;
  statusReason?: string;
  statusAt?: string;
  statusBy?: string;
};

const dir = path.join(process.cwd(), "data");

function readAll<T>(name: string): T[] {
  try {
    const raw = fs.readFileSync(path.join(dir, name), "utf8");
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(name: string, data: unknown) {
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, name);
  fs.writeFileSync(`${target}.tmp`, JSON.stringify(data, null, 2));
  fs.renameSync(`${target}.tmp`, target);
}

export function saveOrder(order: OrderRecord) {
  const all = readAll<OrderRecord>("orders.json");
  all.push(order);
  writeAll("orders.json", all);
}

export function findOrder(id: string) {
  return readAll<OrderRecord>("orders.json").find((order) => order.id === id) ?? null;
}

export function listOrders() {
  return readAll<OrderRecord>("orders.json").slice().reverse();
}

export function listInquiries() {
  return readAll<InquiryRecord>("inquiries.json").slice().reverse();
}

export function listUsers() {
  const stored = readAll<UserRecord>("users.json");
  if (stored.length > 0) return stored;
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_ACCOUNTS !== "true") return [];
  writeAll("users.json", demoUsers);
  return demoUsers.map((user) => ({ ...user }));
}

export function saveUser(user: UserRecord) {
  const all = listUsers();
  const index = all.findIndex((item) => item.id === user.id);
  if (index >= 0) all[index] = user;
  else all.push(user);
  writeAll("users.json", all);
}

export function updateUserStatus(id: string, status: UserStatus) {
  const all = listUsers();
  const user = all.find((item) => item.id === id);
  if (!user || user.role === "admin") return null;
  user.status = status;
  writeAll("users.json", all);
  return user;
}

export function saveInquiry(inquiry: InquiryRecord) {
  const all = readAll<InquiryRecord>("inquiries.json");
  all.push(inquiry);
  writeAll("inquiries.json", all);
}

export function saveMail(mail: MailRecord) {
  const all = readAll<MailRecord>("outbox.json");
  all.push(mail);
  writeAll("outbox.json", all);
}

export function newId(prefix: string) {
  return `${prefix}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit = 8, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}
