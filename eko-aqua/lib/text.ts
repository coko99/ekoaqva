export function clean(value: unknown, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function freshEnough(startedAt: unknown) {
  const started = Number(startedAt);
  if (!Number.isFinite(started)) return false;
  const age = Date.now() - started;
  return age > 1200 && age < 1000 * 60 * 60 * 6;
}
