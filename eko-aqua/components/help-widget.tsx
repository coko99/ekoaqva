"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Minus, RotateCcw, X } from "lucide-react";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { AquaCard } from "@/lib/aqua/knowledge";
import { pageProduct, quietHelp } from "@/lib/page-context";
import { ui } from "@/lib/i18n";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

let bubbleSerial = 0;

function bubbleId(prefix: string) {
  bubbleSerial += 1;
  return `${prefix}-${bubbleSerial}`;
}

type Bubble = {
  id: string;
  role: "user" | "aqua";
  text: string;
  cards?: AquaCard[];
  links?: { href: string; label: string }[];
  suggestions?: string[];
};

type Desk = { enabled: boolean; greeting: { sr: string; en: string } };
type HelpApi = { open: () => void; label: string };

const HelpContext = createContext<HelpApi | null>(null);
const memoryKey = "eas-aqua-chat";

export function useHelp() {
  return useContext(HelpContext);
}

function starter(locale: Locale): string[] {
  return locale === "en"
    ? ["Which Dezanol packs are there?", "What is Anticalc for?", "How does a company get a quote?"]
    : ["Koja pakovanja Dezanol ima?", "Čemu služi Anticalc?", "Kako firma dobija ponudu?"];
}

export function HelpProvider({
  locale,
  desk,
  children,
}: {
  locale: Locale;
  desk?: Desk;
  children: React.ReactNode;
}) {
  const copy = ui(locale);
  const cart = useCart();
  const pathname = usePathname() || "/";
  const titleId = useId();
  const enabled = desk?.enabled !== false;
  const hello = desk?.greeting[locale] || (locale === "sr"
    ? "Zdravo, ja sam AQUA. Pitajte me o proizvodima, pakovanjima, dokumentima ili kontaktu."
    : "Hello, I am AQUA. Ask me about products, packs, documents or contact.");
  const [open, setOpen] = useState(false);
  const [mini, setMini] = useState(false);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [topic, setTopic] = useState("");
  const [messages, setMessages] = useState<Bubble[]>([]);
  const [live, setLive] = useState("");
  const [note, setNote] = useState<"menu" | "form">("menu");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const [formStarted, setFormStarted] = useState(0);
  const product = pageProduct(pathname, locale);
  const quiet = quietHelp(pathname) || /\/(portal|admin)(\/|$)/.test(pathname);
  const raised = Boolean(product) && !quiet;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFormStarted(Date.now());
      try {
        const saved = JSON.parse(sessionStorage.getItem(memoryKey) || "") as { messages?: Bubble[]; topic?: string };
        if (saved.messages?.length) {
          setMessages(saved.messages);
          setTopic(saved.topic || "");
        }
      } catch {
        /* empty session */
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!messages.length) return;
    sessionStorage.setItem(memoryKey, JSON.stringify({ messages, topic }));
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, topic, typing]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function show() {
    setOpen(true);
    setMini(false);
    setNote("menu");
    setMessages((current) => (current.length ? current : [{ id: "hello", role: "aqua", text: hello, suggestions: starter(locale) }]));
  }

  function resetChat() {
    const first: Bubble = { id: bubbleId("hello"), role: "aqua", text: hello, suggestions: starter(locale) };
    setMessages([first]);
    setTopic("");
    setLive("");
    sessionStorage.setItem(memoryKey, JSON.stringify({ messages: [first], topic: "" }));
  }

  async function ask(text: string) {
    const query = text.trim();
    if (query.length < 2 || pending) return;
    const userBubble: Bubble = { id: bubbleId("u"), role: "user", text: query };
    setMessages((current) => [...current, userBubble]);
    setDraft("");
    setPending(true);
    setTyping(true);
    setError("");
    try {
      const response = await fetch("/api/aqua/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, query, topic }),
      });
      const body = (await response.json().catch(() => null)) as (Bubble & { topic?: string; confident?: boolean; error?: string }) | null;
      if (!response.ok || !body?.text) throw new Error(body?.error || copy.errorGeneric);
      const answer: Bubble = {
        id: bubbleId("a"),
        role: "aqua",
        text: body.text,
        cards: body.cards,
        links: body.links,
        suggestions: body.suggestions,
      };
      window.setTimeout(() => {
        setTyping(false);
        setPending(false);
        setMessages((current) => [...current, answer]);
        setTopic(body.topic || "");
        setLive(body.text);
      }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280);
    } catch (reason) {
      setTyping(false);
      setPending(false);
      setError(reason instanceof Error ? reason.message : copy.errorGeneric);
    }
  }

  const suggestions = messages.at(-1)?.suggestions || starter(locale);

  return (
    <HelpContext.Provider value={{ open: show, label: "AQUA" }}>
      {children}
      {quiet || !enabled ? null : (
        <button
          type="button"
          className={cn("aqua-fab fixed right-4 z-40", raised ? "bottom-24 lg:bottom-6" : "bottom-6")}
          aria-expanded={open}
          aria-controls="aqua-panel"
          onClick={() => (open ? setOpen(false) : show())}
        >
          <img src="/media/aqua-avatar.webp" alt="" width={531} height={640} />
          <span>AQUA</span>
        </button>
      )}
      {open && enabled && !quiet ? (
        <section
          id="aqua-panel"
          className={cn("aqua-panel glass-strong fixed right-3 z-50 flex w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden", raised ? "bottom-40 lg:bottom-24" : "bottom-24", mini ? "h-auto" : "h-[min(38rem,calc(100dvh-7.5rem))]")}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
        >
          <header className="flex items-center gap-3 border-b border-deep/10 px-3 py-2.5">
            <img src="/media/aqua-avatar.webp" alt="" width={44} height={52} className="h-11 w-9 object-contain" />
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-sm font-semibold">AQUA</h2>
              <p className="truncate text-xs text-ink/60">{locale === "sr" ? "Virtuelni asistent" : "Virtual assistant"}</p>
            </div>
            <button type="button" className="rounded-md p-1" aria-label={locale === "sr" ? "Novi razgovor" : "New conversation"} onClick={resetChat}>
              <RotateCcw className="size-4" />
            </button>
            <button type="button" className="rounded-md p-1" aria-label={locale === "sr" ? "Smanji" : "Minimise"} onClick={() => setMini((value) => !value)}>
              <Minus className="size-4" />
            </button>
            <button type="button" className="rounded-md p-1" aria-label={copy.close} onClick={() => setOpen(false)}>
              <X className="size-4" />
            </button>
          </header>
          {mini ? null : note === "form" ? (
            <MessageForm
              locale={locale}
              product={product?.name || ""}
              startedAt={formStarted}
              onClose={() => setNote("menu")}
              receipt={receipt}
              setReceipt={setReceipt}
            />
          ) : (
            <>
              <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-3" aria-live="polite">
                {messages.map((message, index) => (
                  <BubbleView
                    key={message.id}
                    message={message}
                    locale={locale}
                    animate={message.role === "aqua" && index === messages.length - 1 && message.id !== "hello"}
                    onOpen={() => setOpen(false)}
                    onAdd={(sku) => cart.add(sku, 1)}
                  />
                ))}
                {typing ? <p className="aqua-dots" aria-hidden><span /><span /><span /></p> : null}
                <span className="sr-only">{live}</span>
              </div>
              {error ? <p className="px-3 text-sm text-destructive" role="alert">{error}</p> : null}
              <div className="flex gap-2 overflow-x-auto px-3 pb-2">
                {suggestions.slice(0, 3).map((item) => (
                  <button key={item} type="button" className="shrink-0 rounded-full bg-white/80 px-3 py-1 text-xs text-deep" onClick={() => void ask(item)}>
                    {item}
                  </button>
                ))}
              </div>
              <form
                className="flex gap-2 border-t border-deep/10 p-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void ask(draft);
                }}
              >
                <Input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  aria-label={locale === "sr" ? "Pitanje za AQUA" : "Question for AQUA"}
                  placeholder={locale === "sr" ? "Pitajte AQUA…" : "Ask AQUA…"}
                  className="h-10"
                />
                <button type="submit" className={cn(buttonVariants(), "h-10 px-3")} disabled={pending}>
                  {locale === "sr" ? "Pošalji" : "Send"}
                </button>
              </form>
              <button type="button" className="px-3 pb-3 text-left text-xs font-medium text-water" onClick={() => setNote("form")}>
                {locale === "sr" ? "Pišite nam ako odgovor nije dovoljan" : "Write to us if the answer is not enough"}
              </button>
            </>
          )}
        </section>
      ) : null}
    </HelpContext.Provider>
  );
}

function BubbleView({
  message,
  locale,
  animate,
  onOpen,
  onAdd,
}: {
  message: Bubble;
  locale: Locale;
  animate: boolean;
  onOpen: () => void;
  onAdd: (sku: string) => void;
}) {
  const [count, setCount] = useState(animate ? 0 : message.text.length);
  useEffect(() => {
    if (!animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = window.setTimeout(() => setCount(message.text.length), 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setInterval(() => {
      setCount((value) => (value >= message.text.length ? value : value + 4));
    }, 16);
    return () => window.clearInterval(timer);
  }, [animate, message.text]);
  const text = message.text.slice(0, count);
  const done = count >= message.text.length;
  return (
    <div className={cn("max-w-[92%] rounded-2xl px-3 py-2 text-sm leading-6", message.role === "user" ? "ml-auto bg-[#006f7a] text-white" : "bg-white/80 text-deep")}>
      <p>{text}</p>
      {done && message.cards?.length ? (
        <ul className="mt-2 grid gap-2">
          {message.cards.map((card) => (
            <li key={card.href + card.title} className="flex gap-2 rounded-xl bg-[#f5f6f0] p-2 text-deep">
              <img src={card.image} alt="" className="h-14 w-14 rounded-lg bg-white object-contain" />
              <div className="min-w-0">
                <p className="font-semibold">{card.title}</p>
                {card.price ? <p className="text-xs">{card.price.toLocaleString("sr-RS")} RSD</p> : null}
                <Link href={card.href} className="text-xs font-semibold text-[#006f7a]" onClick={onOpen}>
                  {locale === "sr" ? "Otvori" : "Open"}
                </Link>
                {card.buyable && card.sku ? (
                  <button type="button" className="ml-2 text-xs font-semibold text-[#4d7a12]" onClick={() => onAdd(card.sku!)}>
                    {locale === "sr" ? "Stavi u korpu" : "Add"}
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {done && message.links?.length ? (
        <p className="mt-2 flex flex-wrap gap-2">
          {message.links.map((link) => (
            <Link key={link.href + link.label} href={link.href} className="font-semibold text-[#006f7a]" onClick={onOpen}>
              {link.label}
            </Link>
          ))}
        </p>
      ) : null}
    </div>
  );
}

function MessageForm({
  locale,
  product,
  startedAt,
  onClose,
  receipt,
  setReceipt,
}: {
  locale: Locale;
  product: string;
  startedAt: number;
  onClose: () => void;
  receipt: string;
  setReceipt: (value: string) => void;
}) {
  const copy = ui(locale);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  if (receipt) {
    return (
      <div className="p-4 text-sm leading-6" role="status">
        <p className="font-semibold">{copy.quoteOk}</p>
        <p className="mt-2">{receipt}</p>
        <button type="button" className="mt-3 text-water" onClick={onClose}>{locale === "sr" ? "Nazad na razgovor" : "Back to the chat"}</button>
      </div>
    );
  }
  return (
    <form
      className="grid gap-3 overflow-y-auto p-4"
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
            product,
            message: data.get("message"),
            website: data.get("website"),
            startedAt,
          }),
        });
        const body = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
        setPending(false);
        if (!response.ok || !body?.id) {
          setError(body?.error || copy.errorGeneric);
          return;
        }
        setReceipt(`${copy.inquiryNo}: ${body.id}`);
      }}
    >
      <label className="text-sm">{copy.name}<Input name="name" required autoComplete="name" className="mt-1 h-10" /></label>
      <label className="text-sm">{copy.email}<Input name="email" type="email" required autoComplete="email" className="mt-1 h-10" /></label>
      <label className="text-sm">{copy.phone}<Input name="phone" type="tel" autoComplete="tel" className="mt-1 h-10" /></label>
      <label className="text-sm">{copy.message}<Textarea name="message" required minLength={10} rows={4} className="mt-1" /></label>
      <div className="hidden" aria-hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
      <div className="flex gap-2">
        <button type="button" className={cn(buttonVariants({ variant: "outline" }), "h-10")} onClick={onClose}>{copy.close}</button>
        <button type="submit" className={cn(buttonVariants(), "h-10 flex-1")} disabled={pending}>{pending ? copy.sending : copy.helpQuestion}</button>
      </div>
    </form>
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
