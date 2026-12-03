export const SITE_GATE_COOKIE = "idolo_ulaz";

export function siteGatePassword() {
  return process.env.SITE_GATE_PASSWORD?.trim() ?? "";
}

export function siteGateToken() {
  return process.env.SITE_GATE_TOKEN?.trim() ?? "";
}

export function safeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/ulaz")) {
    return "/";
  }
  return value;
}
