import Link from "next/link";
import { FaqList } from "@/components/faq-list";
import { buttonVariants } from "@/components/ui/button";
import {
  docsForLine,
  homeReferenceNames,
  homepageLineIds,
  itemsForLine,
  lineById,
  referenceGroups,
} from "@/lib/catalog";
import { faqFor } from "@/lib/faq";
import { ui } from "@/lib/i18n";
import { readSiteNotice } from "@/lib/trade-store";
import { formatMoney, linePath, pagePath, shopPath, t } from "@/lib/paths";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

export function HomeScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const notice = readSiteNotice().text;
  const lines = homepageLineIds
    .map((id) => lineById(id))
    .filter((line) => line !== undefined);

  return (
    <>
      {notice ? <p className="mx-auto max-w-6xl px-4 pt-6 text-sm text-water">{notice}</p> : null}
      <section className="relative overflow-hidden">
        <div className="hero-sheen">
          <img
            src="/media/studio/hero-water.jpg"
            alt=""
            className="h-full w-full object-cover opacity-50"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#07131f] via-[#07131f]/80 to-transparent" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-water uppercase">
              Eko Aqua System · Kruševac
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight sm:text-6xl sm:leading-[1.05]">
              {copy.heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-ink/80">{copy.heroText}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={pagePath(locale, "products")} className={cn(buttonVariants({ size: "lg" }), "h-12 px-5")}>
                {copy.seeProducts}
              </Link>
              <Link
                href={pagePath(locale, "companies")}
                className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-12 px-5")}
              >
                {copy.askCompany}
              </Link>
            </div>
          </div>
          <div className="glass relative grid grid-cols-2 gap-3 rounded-[2rem] p-4">
            <img
              src="/media/studio/dezanol-hero.jpg"
              alt={locale === "en" ? "Dezanol Plus packs" : "Pakovanja Dezanol Plus"}
              className="col-span-2 aspect-square w-full rounded-2xl bg-[#071422] object-contain sm:aspect-[16/10]"
            />
            <img src="/media/studio/anticalc.jpg" alt="Anticalc" className="aspect-square w-full rounded-2xl bg-[#071422] object-contain" />
            <img src="/media/studio/bacti.jpg" alt="Bacti +" className="aspect-square w-full rounded-2xl bg-[#071422] object-contain" />
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-6 md:grid-cols-2">
          <Link href={pagePath(locale, "shop")} className="glass group rounded-[1.7rem] p-6 transition hover:-translate-y-0.5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase opacity-80">{copy.shop}</p>
            <h2 className="mt-2 text-2xl font-semibold">{copy.householdTitle}</h2>
            <p className="mt-2 max-w-md text-sm leading-6 opacity-80">{copy.householdText}</p>
            <p className="mt-5 text-sm font-semibold">{copy.enterShop} →</p>
          </Link>
          <Link href={pagePath(locale, "companies")} className="glass group rounded-[1.7rem] p-6 transition hover:-translate-y-0.5">
            <p className="text-xs font-semibold tracking-[0.18em] text-water uppercase">{copy.nav.companies}</p>
            <h2 className="mt-2 text-2xl font-semibold">{copy.businessTitle}</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-ink/75">{copy.businessText}</p>
            <p className="mt-5 text-sm font-semibold text-water">{copy.askCompany} →</p>
          </Link>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-semibold">{copy.purposeTitle}</h2>
          <p className="mt-2 max-w-2xl text-ink/75">{copy.purposeText}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {copy.purposes.map((purpose) => (
              <Link
                key={purpose.id}
                href={linePath(locale, purpose.line)}
                className="glass rounded-3xl p-5 transition hover:-translate-y-0.5 hover:border-water/50"
              >
                <h3 className="text-lg font-semibold">{purpose.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/75">{purpose.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-4 py-6">
          <h2 className="text-2xl font-semibold">{copy.priorityTitle}</h2>
          <p className="mt-2 max-w-2xl text-ink/75">{copy.priorityText}</p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {lines.map((line) => {
              const priced = itemsForLine(line.id).filter((item) => item.price);
              const lowest = priced.sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0];
              return (
                <article key={line.id} className="glass flex flex-col overflow-hidden rounded-[1.7rem]">
                  <img src={line.image} alt="" className="aspect-square w-full bg-[#071422] object-contain" />
                  <div className="flex flex-1 flex-col p-3 sm:p-5">
                    <h3 className="text-base font-semibold sm:text-xl">{line.name}</h3>
                    <p className="mt-2 flex-1 text-xs leading-5 text-ink/75 sm:text-sm sm:leading-6">{t(line.summary, locale)}</p>
                    <p className="mt-4 text-sm font-semibold text-water">
                      {locale === "sr" && lowest?.price
                        ? `${copy.fromPrice} ${formatMoney(lowest.price)}`
                        : copy.onRequest}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={linePath(locale, line.id)} className={cn(buttonVariants({ variant: "outline" }), "h-10")}>
                        {copy.details}
                      </Link>
                      {locale === "sr" && line.action !== "quote" ? (
                        <Link
                          href={shopPath(locale, line.id === "dezanol" ? "dezanol-sr" : line.id === "bacti" ? "bacti-sr" : line.id)}
                          className={cn(buttonVariants(), "h-10")}
                        >
                          {copy.buyOnline}
                        </Link>
                      ) : (
                        <Link href={`${pagePath(locale, "quote")}?proizvod=${line.id}`} className={cn(buttonVariants(), "h-10")}>
                          {copy.requestQuote}
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-6xl gap-5 px-4 py-12 lg:grid-cols-2">
          <div className="glass rounded-[1.7rem] p-6">
            <h2 className="text-2xl font-semibold">{copy.docsTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-ink/75">{copy.docsText}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {docsForLine("dezanol").slice(0, 3).map((doc) => (
                <li key={doc.id}>
                  <a className="font-medium text-water underline-offset-2 hover:underline" href={doc.href}>
                    {t(doc.title, locale)}
                  </a>
                </li>
              ))}
            </ul>
            <Link href={pagePath(locale, "docs")} className="mt-5 inline-block text-sm font-semibold text-water">
              {copy.docsTitle} →
            </Link>
          </div>
          <div className="glass rounded-[1.7rem] p-6">
            <h2 className="text-2xl font-semibold">{copy.refsTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-ink/75">{copy.refsText}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {homeReferenceNames.map((name) => (
                <li key={name} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm font-medium">
                  {name}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-ink/60">
              {referenceGroups.reduce((sum, group) => sum + group.names.length, 0)}{" "}
              {locale === "en" ? "names on the references page." : "naziva na stranici referenci."}
            </p>
            <Link href={pagePath(locale, "references")} className="mt-3 inline-block text-sm font-semibold text-water">
              {copy.allRefs} →
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <FaqList title={copy.helpFaq} items={faqFor("home", locale)} />
      </section>

      <section className="px-4 pb-14">
        <div className="glass-strong mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[1.7rem] px-6 py-10 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold">{copy.endTitle}</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-ink/75">{copy.endText}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href={pagePath(locale, "companies")} className="neon-b2b inline-flex h-12 items-center rounded-full px-5 text-sm font-medium">
              {copy.askCompany}
            </Link>
            <a href="tel:+38163259988" className="rounded-lg border border-white/30 px-4 py-3 text-sm font-semibold">
              {copy.call}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
