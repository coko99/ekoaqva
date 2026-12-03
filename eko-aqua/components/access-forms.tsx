"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ui } from "@/lib/i18n";
import { formatMoney, pagePath } from "@/lib/paths";
import type { Locale } from "@/lib/types";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

export function LogoutButton({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="outline"
      className="h-10"
      onClick={async () => {
        await fetch("/api/auth/logout/", { method: "POST" });
        router.push(pagePath(locale, "home"));
        router.refresh();
      }}
    >
      {copy.logout}
    </Button>
  );
}

const demoAccounts: { role: "admin" | "b2b"; email: string; password: string }[] = [];

export function LoginForm({ locale, audience = "company" }: { locale: Locale; audience?: "company" | "admin" }) {
  const copy = ui(locale);
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function signIn(email: string, password: string) {
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale, email, password }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string; role?: string };
    setPending(false);
    if (!response.ok || !payload.role) {
      setError(payload.error || copy.errorGeneric);
      return;
    }
    const next = payload.role === "admin" ? pagePath(locale, "admin") : pagePath(locale, "portal");
    window.location.assign(audience === "admin" && payload.role !== "admin" ? pagePath(locale, "portal") : next);
  }

  return (
    <form
      className="glass grid gap-4 rounded-3xl p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void signIn(String(data.get("email") || ""), String(data.get("password") || ""));
      }}
    >
      <Field label={copy.email}>
        <Input className="h-11" name="email" type="email" autoComplete="username" required />
      </Field>
      <Field label={copy.password}>
        <Input className="h-11" name="password" type="password" autoComplete="current-password" minLength={8} required />
      </Field>
      {error ? (
        <p className="text-sm font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="h-11" disabled={pending}>
        {pending ? copy.sending : copy.signIn}
      </Button>
      {demoAccounts.length > 0 ? (
        <div className="grid gap-2 border-t border-white/15 pt-4">
          <p className="text-sm text-ink/80">
            {locale === "en" ? "Test accounts on this local site:" : "Probni nalozi na ovom lokalnom sajtu:"}
          </p>
          {demoAccounts.filter((account) => (audience === "admin" ? account.role === "admin" : account.role === "b2b")).map((account) => (
            <Button
              key={account.email}
              type="button"
              variant="outline"
              className="h-11 justify-start"
              disabled={pending}
              onClick={() => void signIn(account.email, account.password)}
            >
              {account.role === "admin"
                ? locale === "en"
                  ? "Sign in as admin"
                  : "Uđi kao admin"
                : locale === "en"
                  ? "Sign in as a company"
                  : "Uđi kao firma"}
            </Button>
          ))}
        </div>
      ) : null}
    </form>
  );
}

export function RegisterForm({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const startedAt = useRef(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  if (done) {
    return (
      <div className="glass rounded-3xl p-6" role="status">
        <h2 className="text-xl font-semibold">{copy.quoteOk}</h2>
        <p className="mt-2 text-sm leading-6">{copy.pendingNote}</p>
      </div>
    );
  }

  return (
    <form
      className="glass grid gap-4 rounded-3xl p-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const data = new FormData(event.currentTarget);
        const response = await fetch("/api/auth/register/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            company: data.get("company"),
            pib: data.get("pib"),
            name: data.get("name"),
            email: data.get("email"),
            phone: data.get("phone"),
            password: data.get("password"),
            website: data.get("website"),
            startedAt: startedAt.current,
          }),
        });
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        setPending(false);
        if (!response.ok) {
          setError(payload.error || copy.errorGeneric);
          return;
        }
        setDone(true);
      }}
    >
      <input className="hidden" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={copy.company}>
          <Input className="h-11" name="company" required />
        </Field>
        <Field label={copy.pib}>
          <Input className="h-11" name="pib" required minLength={8} />
        </Field>
        <Field label={copy.name}>
          <Input className="h-11" name="name" required />
        </Field>
        <Field label={copy.email}>
          <Input className="h-11" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label={copy.phone}>
          <Input className="h-11" name="phone" required />
        </Field>
        <Field label={copy.password}>
          <Input className="h-11" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </Field>
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="h-11" disabled={pending}>
        {pending ? copy.sending : copy.registerSend}
      </Button>
    </form>
  );
}

export type PortalRow = {
  sku: string;
  name: string;
  image: string;
  retail: number;
  net: number;
};

export function B2bOrderForm({ locale, rows }: { locale: Locale; rows: PortalRow[] }) {
  const copy = ui(locale);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState("");

  if (done) {
    return (
      <div className="glass rounded-3xl p-6" role="status">
        <h2 className="text-xl font-semibold">{copy.b2bOk}</h2>
        <p className="mt-2 font-semibold">{done}</p>
      </div>
    );
  }

  return (
    <form
      className="glass grid gap-4 rounded-3xl p-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const data = new FormData(event.currentTarget);
        const items = rows
          .map((row) => ({ sku: row.sku, qty: Number(data.get(`qty-${row.sku}`) || 0) }))
          .filter((item) => item.qty > 0);
        const response = await fetch("/api/b2b/orders/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            delivery: data.get("delivery"),
            address: data.get("address"),
            city: data.get("city"),
            postal: data.get("postal"),
            note: data.get("note"),
            items,
          }),
        });
        const payload = (await response.json().catch(() => ({}))) as { error?: string; id?: string };
        setPending(false);
        if (!response.ok || !payload.id) {
          setError(payload.error || copy.errorGeneric);
          return;
        }
        setDone(payload.id);
      }}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="text-water">
            <tr>
              <th className="py-2 pr-3 font-medium">{copy.product}</th>
              <th className="py-2 pr-3 font-medium">{copy.retail}</th>
              <th className="py-2 pr-3 font-medium">{copy.net}</th>
              <th className="py-2 font-medium">{copy.qty}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.sku} className="border-t border-white/10">
                <td className="py-3 pr-3">
                  <span className="flex items-center gap-3">
                    <img src={row.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    {row.name}
                  </span>
                </td>
                <td className="py-3 pr-3 text-ink/70">{formatMoney(row.retail)}</td>
                <td className="py-3 pr-3 font-semibold">{formatMoney(row.net)}</td>
                <td className="py-3">
                  <Input
                    className="h-10 w-20"
                    name={`qty-${row.sku}`}
                    type="number"
                    min={0}
                    max={999}
                    defaultValue={0}
                    aria-label={`${copy.qty} ${row.name}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">{copy.ship}</legend>
        <label className="flex items-center gap-2 text-sm">
          <input type="radio" name="delivery" value="courier" defaultChecked />
          {copy.courier}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="radio" name="delivery" value="pickup" />
          {copy.pickup}
        </label>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={copy.address}>
          <Input className="h-11" name="address" />
        </Field>
        <Field label={copy.city}>
          <Input className="h-11" name="city" />
        </Field>
        <Field label={copy.postal}>
          <Input className="h-11" name="postal" />
        </Field>
      </div>
      <Field label={copy.note}>
        <Textarea name="note" rows={3} />
      </Field>
      <p className="text-xs text-ink/70">{copy.vat}</p>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="h-11" disabled={pending}>
        {pending ? copy.sending : copy.placeB2b}
      </Button>
    </form>
  );
}

export function UserStatusButton({
  id,
  status,
  label,
}: {
  id: string;
  status: "active" | "pending" | "suspended";
  label: string;
}) {
  const [pending, setPending] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      className="h-9"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await fetch("/api/admin/users/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status }),
        });
        window.location.reload();
      }}
    >
      {label}
    </Button>
  );
}
