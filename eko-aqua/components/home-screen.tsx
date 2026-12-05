import Link from "next/link";
import { FaqList } from "@/components/faq-list";
import { HeroSlider } from "@/components/hero-slider";
import { ProductStrip } from "@/components/product-strip";
import { buttonVariants } from "@/components/ui/button";
import {
  docsForLine,
  homeReferenceNames,
  referenceGroups,
} from "@/lib/catalog";
import { faqFor } from "@/lib/faq";
import { ui } from "@/lib/i18n";
import { readSiteNotice } from "@/lib/trade-store";
import { itemPath, linePath, pagePath, t } from "@/lib/paths";
import { sceneForLine, useScenes } from "@/lib/use-photos";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

export function HomeScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const notice = readSiteNotice().text;

  return (
    <>
      {notice ? <p className="mx-auto max-w-6xl px-4 pt-6 text-sm text-water">{notice}</p> : null}
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-2 lg:py-16">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-water uppercase">
            Eko Aqua System · Kruševac
          </p>
          <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-ink sm:text-6xl sm:leading-[1.05]">
            {copy.heroTitle}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-ink/75">{copy.heroText}</p>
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
        <HeroSlider locale={locale} />
      </section>

      <ProductStrip locale={locale} />

      <section className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="text-2xl font-semibold">{locale === "sr" ? "U upotrebi" : "In use"}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/70">
          {locale === "sr"
            ? "Dezanol u objektu, Anticalc na cevi, Bacti + u dvorištu i Clavis Mg tamo gde se koristi."
            : "Dezanol in a building, Anticalc on a pipe, Bacti + in a yard, and Clavis Mg where it is used."}
        </p>
        <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {useScenes.map((scene) => {
            const href = scene.sku && locale === "sr" ? itemPath(locale, scene.sku) : linePath(locale, scene.lineId);
            return (
              <li key={scene.src}>
                <Link href={href} className="group block overflow-hidden rounded-2xl bg-white shadow-sm">
                  <img
                    src={scene.src}
                    alt={t(scene.alt, locale)}
                    width={1600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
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
            {copy.purposes.map((purpose) => {
              const photo = sceneForLine(purpose.line);
              return (
                <Link
                  key={purpose.id}
                  href={linePath(locale, purpose.line)}
                  className="glass overflow-hidden rounded-3xl transition hover:-translate-y-0.5 hover:border-water/50"
                >
                  {photo ? (
                    <img src={photo.src} alt="" width={1600} height={900} loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
                  ) : null}
                  <div className="p-5">
                    <h3 className="text-lg font-semibold">{purpose.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-ink/75">{purpose.text}</p>
                  </div>
                </Link>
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
            <Link href={pagePath(locale, "recommendations")} className="mt-4 inline-block text-sm font-semibold text-water">
              {copy.recommendations} →
            </Link>
            <Link href={pagePath(locale, "references")} className="mt-3 ml-4 inline-block text-sm font-semibold text-water">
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
