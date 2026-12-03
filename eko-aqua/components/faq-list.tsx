"use client";

import Link from "next/link";
import { useEffect } from "react";

export function FaqList({
  title,
  items,
}: {
  title: string;
  items: { id: string; question: string; answer: string; more: { href: string; label: string } }[];
}) {
  useEffect(() => {
    function openFromHash() {
      const id = window.location.hash.replace("#", "");
      const target = id ? document.getElementById(id) : null;
      if (target instanceof HTMLDetailsElement) {
        target.open = true;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          target.scrollIntoView({ block: "nearest" });
        }
      }
    }
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  if (items.length === 0) return null;

  return (
    <section id="pitanja" className="mt-10" aria-labelledby="pitanja-naslov">
      <h2 id="pitanja-naslov" className="text-xl font-semibold">
        {title}
      </h2>
      <div className="mt-4 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/15">
        {items.map((item) => (
          <details key={item.id} id={item.id} className="group bg-white/[0.03] px-4 py-3 open:bg-white/[0.05]">
            <summary className="cursor-pointer list-none text-sm font-medium marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-3">
                {item.question}
                <span aria-hidden className="text-water group-open:rotate-45">+</span>
              </span>
            </summary>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-ink/80">{item.answer}</p>
            <Link href={item.more.href} className="mt-2 inline-block text-sm font-semibold text-water">
              {item.more.label}
            </Link>
          </details>
        ))}
      </div>
    </section>
  );
}
