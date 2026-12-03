import { buttonVariants } from "@/components/ui/button";
import { docsForLine } from "@/lib/catalog";
import { ui } from "@/lib/i18n";
import { docHref, pagePath } from "@/lib/paths";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

export function DocLinks({ locale, lineId }: { locale: Locale; lineId: string }) {
  const copy = ui(locale);
  const docs = docsForLine(lineId);
  const manual = docs.find((doc) => /uput|instruct/i.test(`${doc.kind.sr} ${doc.kind.en}`));
  const certs = docs.some((doc) => /sertif|certif/i.test(`${doc.kind.sr} ${doc.kind.en}`));
  if (!manual && !certs) return null;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {manual ? (
        <a href={docHref(locale, manual.href)} className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}>
          {copy.manual}
        </a>
      ) : null}
      {certs ? (
        <a
          href={`${pagePath(locale, "docs")}?proizvod=${encodeURIComponent(lineId)}`}
          className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
        >
          {copy.certs}
        </a>
      ) : null}
    </div>
  );
}
