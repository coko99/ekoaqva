import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import { listUsers, type UserRecord, type UserRole } from "./store";

const COOKIE = "eas_session";
const WEEK = 60 * 60 * 24 * 7;

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserRecord["status"];
  company: string;
  pib: string;
  phone: string;
  discountPercent: number;
};

type SessionPayload = {
  uid: string;
  role: UserRole;
  exp: number;
};

function secret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  const file = path.join(process.cwd(), "data", ".session-secret");
  try {
    const existing = fs.readFileSync(file, "utf8").trim();
    if (existing) return existing;
  } catch {
    // Created on first use so the signing key is not stored in the repository.
  }
  const value = randomBytes(32).toString("hex");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, value, { mode: 0o600 });
  return value;
}

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(password, salt, 32).toString("hex");
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, hash: string) {
  const next = scryptSync(password, salt, 32);
  const prev = Buffer.from(hash, "hex");
  if (next.length !== prev.length) return false;
  return timingSafeEqual(next, prev);
}

export function signSession(payload: SessionPayload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function readToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", secret()).update(body).digest("base64url");
  const left = Buffer.from(sig);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (!payload.uid || !payload.exp || payload.exp < Date.now()) return null;
    if (payload.role !== "admin" && payload.role !== "b2b") return null;
    return payload;
  } catch {
    return null;
  }
}

export function sessionCookie(token: string) {
  return {
    name: COOKIE,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: WEEK,
    },
  };
}

export async function currentUser(): Promise<UserRecord | null> {
  const jar = await cookies();
  const payload = readToken(jar.get(COOKIE)?.value);
  if (!payload) return null;
  const user = listUsers().find((item) => item.id === payload.uid);
  if (!user || user.status !== "active" || user.role !== payload.role) return null;
  return user;
}

export function publicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    status: user.status,
    company: user.company,
    pib: user.pib,
    phone: user.phone,
    discountPercent: user.discountPercent,
  };
}

export function issueSession(user: UserRecord) {
  return signSession({
    uid: user.id,
    role: user.role,
    exp: Date.now() + WEEK * 1000,
  });
}
