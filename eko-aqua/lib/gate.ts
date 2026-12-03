export const GATE_COOKIE = "eas_gate";

const encoder = new TextEncoder();

function gateCode() {
  return process.env.GATE_CODE?.trim() ?? "";
}

function gateSecret() {
  return process.env.GATE_SECRET?.trim() ?? "";
}

export function safeNext(value: unknown) {
  const next = typeof value === "string" ? value : "";
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  if (next.startsWith("/ulaz")) return "/";
  return next;
}

export function configuredGate() {
  return gateCode().length > 0 && gateSecret().length > 0;
}

export function matchesGateCode(value: string) {
  const code = gateCode();
  return configuredGate() && value === code;
}

export async function gateToken() {
  if (!configuredGate()) return "";
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(gateSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(gateCode()));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function validGate(value: string | undefined) {
  if (!value || !configuredGate()) return false;
  const expected = await gateToken();
  if (!expected || value.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < value.length; index += 1) {
    mismatch |= value.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return mismatch === 0;
}
