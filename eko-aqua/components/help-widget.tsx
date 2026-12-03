"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { whatsappLink, viberLink } from "@/lib/channels";
import { faqFor } from "@/lib/faq";
import { ui } from "@/lib/i18n";
import { helpGreeting, pageProduct, quietHelp } from "@/lib/page-context";
import { linePath, pagePath } from "@/lib/paths";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

type HelpApi = { open: () => void; label: string };

const HelpContext = createContext<HelpApi | null>(null);

export function useHelp() {
  return useContext(HelpContext);
}

export function HelpProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const copy = ui(locale);
  const pathname = usePathname() || "/";
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"menu" | "form">("menu");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [receipt, setReceipt] = useState<{ id: string; email: string; product: string } | null>(null);
  const startedAt = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const product = pageProduct(pathname, locale);
  const greeting = helpGreeting(locale, product);
  const quiet = quietHelp(pathname);
  const raised = Boolean(product) && !quiet;

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (!open) return;
    const node = panelRef.current?.querySelector<HTMLElement>("button, a, input, textarea");
    node?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, view]);

  function show() {
    setView("menu");
    setOpen(true);
  }

  const chatText = greeting || (locale === "sr" ? "Zdravo, trebam pomoć oko proizvoda Eko Aqua System." : "Hello, I need help with an Eko Aqua System product.");
  const wa = whatsappLink(chatText);
  const viber = viberLink(chatText);
  const place = product?.lineId === "dezanol" || product?.lineId === "anticalc" ? product.lineId : "home";
  const questions = faqFor(place, locale).slice(0, 4);
  const questionBase = place === "home" ? pagePath(locale, "home") : linePath(locale, place);

  return (
    <HelpContext.Provider value={{ open: show, label: copy.help }}>
      {children}
      {quiet ? null : (
        <button
          type="button"
          className={cn(
            "fixed right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-leaf px-3 text-sm font-semibold text-[#04210f] shadow-[0_10px_30px_rgba(0,0,0,0.35)]",
            raised ? "bottom-24 lg:bottom-6" : "bottom-6",
          )}
          aria-expanded={open}
          aria-controls="pomoc-panel"
          onClick={() => setOpen((value) => !value)}
        >
          <MessageCircle className="size-5" aria-hidden />
          <span className="hidden sm:inline">{copy.help}</span>
        </button>
      )}
      {open ? (
        <div
          id="pomoc-panel"
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          className={cn(
            "glass-strong fixed right-4 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-3xl p-4",
            raised ? "bottom-40 lg:bottom-20" : "bottom-20",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <h2 id={titleId} className="text-base font-semibold">
              {copy.helpTitle}
            </h2>
            <button type="button" className="rounded-md p-1 text-ink/70" aria-label={copy.close} onClick={() => setOpen(false)}>
              <X className="size-4" />
            </button>
          </div>
          {view === "menu" ? (
            <ul className="mt-3 space-y-2">
              <li>
                {wa ? (
                  <a href={wa} className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full justify-start px-3")} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                ) : (
                  <p className="rounded-xl border border-white/15 px-3 py-2 text-sm">
                    <span className="font-medium">WhatsApp</span>
                    <span className="mt-1 block text-ink/65">{copy.helpSoon}</span>
                  </p>
                )}
              </li>
              <li>
                {viber ? (
                  <a href={viber} className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full justify-start px-3")}>
                    Viber
                  </a>
                ) : (
                  <p className="rounded-xl border border-white/15 px-3 py-2 text-sm">
                    <span className="font-medium">Viber</span>
                    <span className="mt-1 block text-ink/65">{copy.helpSoon}</span>
                  </p>
                )}
              </li>
              <li>
                <button type="button" className={cn(buttonVariants(), "h-11 w-full")} onClick={() => setView("form")}>
                  {copy.helpWrite}
                </button>
              </li>
              <li>
                <p className="px-1 pt-1 text-xs font-semibold tracking-wide text-water uppercase">{copy.helpFaq}</p>
                <ul className="mt-1 space-y-1">
                  {questions.map((item) => (
                    <li key={item.id}>
                      <Link href={`${questionBase}#${item.id}`} className="block rounded-lg px-2 py-1.5 text-sm hover:bg-white/10" onClick={() => setOpen(false)}>
                        {item.question}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          ) : receipt ? (
            <div className="mt-3 text-sm leading-6" role="status">
              <p className="font-semibold">{copy.quoteOk}</p>
              <p className="mt-2">{copy.inquiryNo}: {receipt.id}</p>
              {receipt.product ? <p>{copy.area}: {receipt.product}</p> : null}
              <p>{copy.inquiryCopy} {receipt.email}.</p>
            </div>
          ) : (
            <form
              className="mt-3 grid gap-3"
              onSubmit={async (event) => {
                event.preventDefault();
                setPending(true);
                setError("");
                const data = new FormData(event.currentTarget);
                const response = await fetch("/api/inquiries/", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    locale,
                    kind: "help",
                    name: data.get("name"),
                    email: data.get("email"),
                    phone: data.get("phone"),
                    product: product?.name ?? "",
                    message: data.get("message"),
                    website: data.get("website"),
                    startedAt: startedAt.current,
                  }),
                });
                const body = (await response.json().catch(() => null)) as { id?: string; email?: string; product?: string; error?: string } | null;
                setPending(false);
                if (!response.ok || !body?.id) {
                  setError(body?.error || copy.errorGeneric);
                  return;
                }
                setReceipt({ id: body.id, email: body.email || String(data.get("email")), product: body.product || product?.name || "" });
              }}
            >
              <label className="text-sm">
                {copy.name}
                <Input name="name" required autoComplete="name" className="mt-1 h-10" />
              </label>
              <label className="text-sm">
                {copy.email}
                <Input name="email" type="email" required autoComplete="email" className="mt-1 h-10" />
              </label>
              <label className="text-sm">
                {copy.phone}
                <Input name="phone" type="tel" autoComplete="tel" className="mt-1 h-10" />
              </label>
              {product ? <p className="text-xs text-ink/70">{copy.area}: {product.name}</p> : null}
              <label className="text-sm">
                {copy.message}
                <Textarea name="message" required minLength={10} rows={4} defaultValue={greeting} className="mt-1" />
              </label>
              <div className="hidden" aria-hidden>
                <input name="website" tabIndex={-1} autoComplete="off" />
              </div>
              {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
              <div className="flex gap-2">
                <button type="button" className={cn(buttonVariants({ variant: "outline" }), "h-10")} onClick={() => setView("menu")}>
                  {copy.close}
                </button>
                <button type="submit" className={cn(buttonVariants(), "h-10 flex-1")} disabled={pending}>
                  {pending ? copy.sending : copy.helpQuestion}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : null}
    </HelpContext.Provider>
  );
}

export function HelpLink({ className }: { className?: string }) {
  const help = useHelp();
  if (!help) return null;
  return (
    <button type="button" className={cn("text-sm font-semibold text-water underline-offset-2 hover:underline", className)} onClick={help.open}>
      {help.label}
    </button>
  );
}

export function OpenHelpButton({ label, className }: { label: string; className?: string }) {
  const help = useHelp();
  if (!help) return null;
  return (
    <button type="button" className={className} onClick={help.open}>
      {label}
    </button>
  );
}
