"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { ui } from "@/lib/i18n";
import { searchSite, type SearchHit } from "@/lib/search";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

const kindLabel: Record<SearchHit["kind"], { sr: string; en: string }> = {
  product: { sr: "Proizvod", en: "Product" },
  doc: { sr: "Dokument", en: "Document" },
  faq: { sr: "Pitanje", en: "Question" },
};

export function SiteSearch({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const listId = useId();
  const box = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const hits = query.trim().length >= 2 ? searchSite(locale, query) : [];

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border lg:hidden"
        aria-expanded={expanded}
        aria-label={copy.searchLabel}
        onClick={() => {
          setExpanded((value) => !value);
          setOpen(true);
        }}
      >
        <Search className="size-4" />
      </button>
      <form
        role="search"
        className={cn(
          "absolute right-0 top-12 z-50 w-[min(20rem,calc(100vw-2rem))] lg:static lg:block lg:w-44 lg:focus-within:w-64",
          expanded ? "block" : "hidden lg:block",
        )}
        onSubmit={(event) => {
          event.preventDefault();
          const first = hits[0];
          if (first) window.location.assign(first.href);
        }}
      >
        <label className="sr-only" htmlFor={`${listId}-input`}>
          {copy.searchLabel}
        </label>
        <input
          id={`${listId}-input`}
          value={query}
          placeholder={copy.searchHint}
          autoComplete="off"
          role="combobox"
          aria-expanded={open && hits.length > 0}
          aria-controls={listId}
          className="h-10 w-full rounded-lg border border-input px-3 text-sm"
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
        />
        {open && hits.length > 0 ? (
          <ul id={listId} role="listbox" className="glass-strong absolute mt-2 w-full overflow-hidden rounded-2xl">
            {hits.map((hit) => (
              <li key={hit.id} role="option" aria-selected={false}>
                <Link href={hit.href} className="block px-3 py-2 hover:bg-white/10" onClick={() => setOpen(false)}>
                  <span className="block text-sm font-medium">{hit.title}</span>
                  <span className="block text-xs text-ink/60">
                    {kindLabel[hit.kind][locale]} · {hit.hint}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </form>
    </div>
  );
}
