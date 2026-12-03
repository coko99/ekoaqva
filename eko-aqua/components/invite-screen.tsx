"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Locale } from "@/lib/types";

export function InviteScreen({ locale, token }: { locale: Locale; token: string }) {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const sr = locale !== "en";
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-semibold">{sr ? "Postavite lozinku" : "Set your password"}</h1>
      <p className="mt-3 text-sm text-ink/75">{sr ? "Ovim linkom otvarate pristup portalu. Lozinka ostaje samo kod vas." : "This link opens your portal access. The password stays with you."}</p>
      <form
        className="glass mt-6 grid gap-3 rounded-3xl p-5"
        onSubmit={(event) => {
          event.preventDefault();
          setPending(true);
          setMessage("");
          void fetch("/api/auth/invite/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token, password }),
          })
            .then(async (response) => {
              const body = (await response.json().catch(() => ({}))) as { error?: string };
              if (!response.ok) throw new Error(body.error || "Pozivnica nije prihvaćena.");
              window.location.assign(sr ? "/prijava/" : "/en/sign-in/");
            })
            .catch((error: unknown) => {
              setMessage(error instanceof Error ? error.message : "Greška");
              setPending(false);
            });
        }}
      >
        <Input type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={sr ? "Nova lozinka" : "New password"} required autoComplete="new-password" />
        {message ? <p className="text-sm">{message}</p> : null}
        <Button type="submit" disabled={pending || token.length < 10}>{sr ? "Sačuvaj i idi na prijavu" : "Save and sign in"}</Button>
      </form>
    </div>
  );
}
