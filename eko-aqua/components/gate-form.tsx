"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function GateForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="mt-6 grid gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const data = new FormData(event.currentTarget);
        const next = new URLSearchParams(window.location.search).get("next") || "/";
        const response = await fetch("/api/gate/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: data.get("code"), next }),
        });
        const payload = (await response.json().catch(() => ({}))) as { error?: string; next?: string };
        setPending(false);
        if (!response.ok || !payload.next) {
          setError(payload.error || "Šifra nije tačna.");
          return;
        }
        window.location.assign(payload.next);
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="sifra">Šifra</Label>
        <Input
          id="sifra"
          name="code"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          required
          minLength={4}
          maxLength={12}
          className="h-12 tracking-[0.3em]"
        />
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="h-12" disabled={pending}>
        {pending ? "Proveravam…" : "Uđi"}
      </Button>
    </form>
  );
}
