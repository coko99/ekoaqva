"use client";

import { useMemo, useState } from "react";
import { documents, lineById, lines } from "@/lib/catalog";
import { ui } from "@/lib/i18n";
import { docHref, t } from "@/lib/paths";
import type { Locale } from "@/lib/types";

export function DocsTable({
  locale,
  query,
  product,
}: {
  locale: Locale;
  query: string;
  product: string;
}) {
  const copy = ui(locale);
  const [q, setQ] = useState(query);
  const [lineId, setLineId] = useState(product);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return documents.filter((doc) => {
      if (lineId && doc.lineId !== lineId) return false;
      if (!needle) return true;
      const blob = `${t(doc.title, locale)} ${t(doc.kind, locale)} ${t(doc.issuer, locale)} ${lineById(doc.lineId)?.name ?? ""}`.toLowerCase();
      return blob.includes(needle);
    });
  }, [lineId, locale, q]);

  return (
    <div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1 text-sm font-medium">
          {copy.searchDocs}
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            className="mt-1 h-11 w-full rounded-lg border border-input px-3"
          />
        </label>
        <label className="text-sm font-medium sm:w-64">
          {copy.product}
          <select
            value={lineId}
            onChange={(event) => setLineId(event.target.value)}
            className="mt-1 h-11 w-full rounded-lg border border-input px-3"
          >
            <option value="">{copy.allProducts}</option>
            {lines.map((line) => (
              <option key={line.id} value={line.id}>
                {line.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-mist">
            <tr>
              <th className="px-4 py-3 font-medium">{copy.documents}</th>
              <th className="px-4 py-3 font-medium">{copy.product}</th>
              <th className="px-4 py-3 font-medium">{copy.kind}</th>
              <th className="px-4 py-3 font-medium">{copy.issuer}</th>
              <th className="px-4 py-3 font-medium">{copy.version}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((doc) => (
              <tr key={doc.id} className="border-t border-white/10 odd:bg-white/5">
                <td className="px-4 py-3">
                  <a className="font-medium text-water hover:underline" href={docHref(locale, doc.href)}>
                    {t(doc.title, locale)}
                  </a>
                </td>
                <td className="px-4 py-3">{lineById(doc.lineId)?.name}</td>
                <td className="px-4 py-3">{t(doc.kind, locale)}</td>
                <td className="px-4 py-3">{t(doc.issuer, locale)}</td>
                <td className="px-4 py-3">{t(doc.version, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? <p className="mt-4 text-sm">{copy.noDocs}</p> : null}
    </div>
  );
}
