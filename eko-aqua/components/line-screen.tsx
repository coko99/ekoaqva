import Link from "next/link";
import { DocLinks } from "@/components/doc-links";
import { FaqList } from "@/components/faq-list";
import { OpenHelpButton } from "@/components/help-widget";
import { LineOrder } from "@/components/line-order";
import { buttonVariants } from "@/components/ui/button";
import { docsForLine, itemsForLine, lineById, lines } from "@/lib/catalog";
import { ui } from "@/lib/i18n";
import { faqFor, type FaqPlace } from "@/lib/faq";
import { docHref, linePath, pagePath, t } from "@/lib/paths";
import { sceneForLine } from "@/lib/use-photos";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

export function LineScreen({
  locale,
  lineId,
  sectionId,
}: {
  locale: Locale;
  lineId: string;
  sectionId?: string;
}) {
  const line = lineById(lineId);
  if (!line) return null;
  const copy = ui(locale);
  const section = sectionId
    ? line.sections.find((item) => item.id === sectionId)
    : undefined;
  const items = itemsForLine(line.id);
  const docs = docsForLine(line.id);
  const scene = sceneForLine(line.id);

  return (
    <article className="pb-24 lg:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <nav className="text-sm text-ink/60" aria-label="breadcrumb">
          <Link href={pagePath(locale, "home")}>{copy.breadcrumbHome}</Link>
          <span> / </span>
          <Link href={pagePath(locale, "products")}>{copy.nav.products}</Link>
          <span> / </span>
          <span className="text-ink">{section ? t(section.title, locale) : line.name}</span>
        </nav>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-sm font-semibold text-water">{line.name}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">
              {section ? t(section.title, locale) : line.name}
            </h1>
            <p className="mt-4 text-lg leading-8 text-ink/80">
              {section ? t(section.body[0], locale) : t(line.lead, locale)}
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {line.points.map((point) => (
                <li key={point.sr} className="flex gap-2">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-leaf" />
                  {t(point, locale)}
                </li>
              ))}
            </ul>
            <Link href={`${pagePath(locale, "docs")}?proizvod=${line.id}`} className="mt-5 inline-block text-sm font-semibold text-water">
              {locale === "en" ? "Documents for this product" : "Dokumentacija ovog proizvoda"}
            </Link>
            <DocLinks locale={locale} lineId={line.id} />
            <LineOrder
              locale={locale}
              lineName={line.name}
              packs={items.map((item) => ({
                sku: item.sku,
                name: t(item.name, locale),
                price: item.price,
                buyable: line.action !== "quote" && item.buyable,
              }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {scene ? (
              <img
                src={scene.src}
                alt={t(scene.alt, locale)}
                className="col-span-2 aspect-video w-full rounded-2xl object-cover"
              />
            ) : null}
            {line.gallery.slice(0, 4).map((image) => (
              <img
                key={image.src}
                src={image.src}
                alt={t(image.alt, locale)}
                className="aspect-square w-full rounded-2xl bg-foam object-contain"
              />
            ))}
          </div>
        </div>

        {line.sections.length > 0 ? (
          <div className="mt-8 flex flex-wrap gap-2">
            <Link
              href={linePath(locale, line.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium",
                !sectionId ? "bg-leaf text-[#04210f]" : "bg-mist",
              )}
            >
              {copy.details}
            </Link>
            {line.sections.map((item) => (
              <Link
                key={item.id}
                href={linePath(locale, line.id, item.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-medium",
                  sectionId === item.id ? "bg-leaf text-[#04210f]" : "bg-mist",
                )}
              >
                {t(item.title, locale)}
              </Link>
            ))}
          </div>
        ) : null}

        {!section ? (
          <div className="mt-10 max-w-3xl space-y-4 text-[15px] leading-7 text-ink/85">
              {line.body.map((paragraph) => (
                <p key={paragraph.sr}>{t(paragraph, locale)}</p>
              ))}
              <h2 className="pt-2 text-xl font-semibold text-ink">{copy.application}</h2>
              <ul className="list-disc space-y-1 pl-5">
                {line.applications.map((item) => (
                  <li key={item.sr}>{t(item, locale)}</li>
                ))}
              </ul>
          </div>
        ) : (
          <div className="mt-8 max-w-3xl space-y-4 text-[15px] leading-7">
            {section.body.slice(1).map((paragraph) => (
              <p key={paragraph.sr}>{t(paragraph, locale)}</p>
            ))}
          </div>
        )}

        {line.id === "dezanol" || line.id === "anticalc" ? (
          <FaqList title={copy.helpFaq} items={faqFor(line.id as FaqPlace, locale)} />
        ) : null}

        {line.id === "anticalc" && (!section || section.id === "ugradnja") ? (
          <div className="mt-8 max-w-3xl">
            <p className="text-sm leading-6 text-ink/80">
              {locale === "en"
                ? "The cold-water column is model P 20 MM, up to 45 °C. The hot-water column is model PT 20 MM, up to 80 °C. The sizes are the ones in the manufacturer table."
                : "Kolona hladne vode je model P 20 MM, do 45 °C. Kolona tople vode je model PT 20 MM, do 80 °C. Mere su one iz tabele proizvođača."}
            </p>
            <OpenHelpButton label={copy.chooseHelp} className={cn(buttonVariants(), "mt-4 h-11 px-4")} />
          </div>
        ) : null}

        {line.specs && (!section || section.id === "ugradnja") ? (
          <div id="tehnika" className="mt-10 overflow-x-auto rounded-2xl border border-border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="bg-mist px-4 py-3 text-left text-base font-semibold">
                {copy.technical}
              </caption>
              <thead className="bg-deep text-white">
                <tr>
                  <th className="px-4 py-3 font-medium">W-M.H.D. 436 3</th>
                  <th className="px-4 py-3 font-medium">{copy.cold}</th>
                  <th className="px-4 py-3 font-medium">{copy.hot}</th>
                </tr>
              </thead>
              <tbody>
                {line.specs.map((row, index) => (
                  <tr key={row.label.sr} className={index % 2 ? "bg-white" : "bg-mist"}>
                    <th className="px-4 py-3 font-medium">{t(row.label, locale)}</th>
                    <td className="px-4 py-3">{row.cold}</td>
                    <td className="px-4 py-3">{row.hot}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {(!section || section.id === "sertifikati" || section.id === "bezbednost") && docs.length > 0 ? (
          <div className="mt-10">
            <h2 className="text-xl font-semibold">{copy.documents}</h2>
            <ul className="mt-4 divide-y divide-border rounded-2xl border border-border">
              {docs.map((doc) => (
                <li key={doc.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <a className="font-medium text-water hover:underline" href={docHref(locale, doc.href)}>
                      {t(doc.title, locale)}
                    </a>
                    <p className="text-xs text-ink/60">
                      {t(doc.kind, locale)} · {t(doc.issuer, locale)} · {t(doc.version, locale)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

    </article>
  );
}

export function ProductsScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-semibold">{copy.nav.products}</h1>
      <p className="mt-3 max-w-2xl text-ink/75">{copy.heroText}</p>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {lines.map((line) => {
          const scene = sceneForLine(line.id);
          return (
          <article key={line.id} className="overflow-hidden rounded-2xl border border-border">
            <img
              src={scene?.src ?? line.image}
              alt={scene ? t(scene.alt, locale) : line.name}
              className={scene ? "aspect-video w-full object-cover" : "aspect-square w-full bg-foam object-contain"}
            />
            <div className="p-3 sm:p-4">
              <h2 className="text-base font-semibold sm:text-xl">
                <Link href={linePath(locale, line.id)}>{line.name}</Link>
              </h2>
              <p className="mt-1 text-xs leading-5 text-ink/75 sm:text-sm sm:leading-6">{t(line.summary, locale)}</p>
              <Link href={linePath(locale, line.id)} className="mt-2 inline-block text-sm font-semibold text-water">
                {copy.details}
              </Link>
            </div>
          </article>
          );
        })}
      </div>
    </div>
  );
}
