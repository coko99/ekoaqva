export const GATE_CODE = "1706";
export const GATE_COOKIE = "eas_gate";

const encoder = new TextEncoder();

export function safeNext(value: unknown) {
  const next = typeof value === "string" ? value : "";
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  if (next.startsWith("/ulaz")) return "/";
  return next;
}

export async function gateToken() {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode("eko-aqua-entry-gate"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(GATE_CODE));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function validGate(value: string | undefined) {
  if (!value) return false;
  const expected = await gateToken();
  if (value.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < value.length; index += 1) {
    mismatch |= value.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return mismatch === 0;
}
