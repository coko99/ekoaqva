export const VAT_RATE = 0.2;

export type CustomerGroup = "standard" | "ugostiteljstvo" | "industrija" | "distributer";
export type OrderMode = "buy" | "quote";

export type TradeSku = {
  sku: string;
  lineId: string;
  name: string;
  unit: string;
  packSize: number;
  minQty: number;
  orderMode: OrderMode;
  availability: string;
  baseNet: number | null;
  allowQtyBreak: boolean;
  allowPromo: boolean;
  image: string;
};

export type QtyBreak = { sku: string; minQty: number; percent: number };
export type ContractPrice = {
  id: string;
  companyId: string;
  sku: string;
  unitNet: number;
  validFrom: string;
  validTo: string;
};
export type Promo = {
  id: string;
  kind: "time" | "value";
  label: string;
  sku?: string;
  percent: number;
  validFrom: string;
  validTo: string;
  minNet?: number;
  groups?: CustomerGroup[];
  companyIds?: string[];
};

export const groups: Record<CustomerGroup, { name: string; factor: number }> = {
  standard: { name: "Standard", factor: 1 },
  ugostiteljstvo: { name: "Ugostiteljstvo", factor: 0.95 },
  industrija: { name: "Industrija", factor: 0.92 },
  distributer: { name: "Distributeri", factor: 0.88 },
};

export const tradeSkus: TradeSku[] = [
  { sku: "dezanol-02", lineId: "dezanol", name: "Dezanol Plus 0,2 l sa raspršivačem", unit: "kom", packSize: 12, minQty: 1, orderMode: "buy", availability: "Na stanju", baseNet: 153, allowQtyBreak: true, allowPromo: true, image: "/media/studio/dezanol-02.jpg" },
  { sku: "dezanol-05", lineId: "dezanol", name: "Dezanol Plus 0,5 l sa raspršivačem", unit: "kom", packSize: 12, minQty: 1, orderMode: "buy", availability: "Na stanju", baseNet: 268, allowQtyBreak: true, allowPromo: true, image: "/media/studio/dezanol-05.jpg" },
  { sku: "dezanol-10", lineId: "dezanol", name: "Dezanol Plus 10 l balon", unit: "balon", packSize: 1, minQty: 1, orderMode: "buy", availability: "Na stanju", baseNet: 1675, allowQtyBreak: true, allowPromo: true, image: "/media/studio/dezanol-10.jpg" },
  { sku: "bacti", lineId: "bacti", name: "Bacti +", unit: "kom", packSize: 6, minQty: 1, orderMode: "buy", availability: "Na stanju", baseNet: 1415, allowQtyBreak: true, allowPromo: true, image: "/media/studio/bacti.jpg" },
  { sku: "clavis-110", lineId: "clavis", name: "Clavis Mg sprej 110 ml", unit: "kom", packSize: 12, minQty: 1, orderMode: "buy", availability: "Na stanju", baseNet: 637, allowQtyBreak: false, allowPromo: true, image: "/media/studio/clavis-110.jpg" },
  { sku: "clavis-250", lineId: "clavis", name: "Clavis Mg sprej 250 ml", unit: "kom", packSize: 12, minQty: 1, orderMode: "buy", availability: "Na stanju", baseNet: 1063, allowQtyBreak: false, allowPromo: true, image: "/media/studio/clavis-250.jpg" },
  { sku: "anticalc", lineId: "anticalc", name: "Anticalc, izbor modela", unit: "kom", packSize: 1, minQty: 1, orderMode: "quote", availability: "Rok po modelu, oko 7 dana", baseNet: 28800, allowQtyBreak: false, allowPromo: false, image: "/media/studio/anticalc.jpg" },
  { sku: "aquaenzym", lineId: "aquaenzym", name: "Aquaenzym, enzimski preparat", unit: "l", packSize: 5, minQty: 5, orderMode: "quote", availability: "Na upit", baseNet: 2400, allowQtyBreak: false, allowPromo: false, image: "/media/studio/aquaenzym.jpg" },
  { sku: "difuzor", lineId: "difuzor", name: "Dezinfekcioni difuzor", unit: "kom", packSize: 1, minQty: 1, orderMode: "quote", availability: "Na upit", baseNet: 18500, allowQtyBreak: false, allowPromo: false, image: "/media/studio/difuzor.jpg" },
  { sku: "clavis-30", lineId: "clavis", name: "Clavis Mg sprej 30 ml", unit: "kom", packSize: 1, minQty: 1, orderMode: "quote", availability: "Na upit", baseNet: null, allowQtyBreak: false, allowPromo: false, image: "/media/studio/clavis-30.jpg" },
];

export const qtyBreaks: QtyBreak[] = [
  { sku: "dezanol-02", minQty: 12, percent: 5 },
  { sku: "dezanol-05", minQty: 12, percent: 5 },
  { sku: "dezanol-10", minQty: 4, percent: 5 },
  { sku: "bacti", minQty: 6, percent: 4 },
];

export const seedContracts: ContractPrice[] = [
  {
    id: "ug-moskva-02",
    companyId: "firma-moskva",
    sku: "dezanol-02",
    unitNet: 140,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
  },
];

export const seedPromos: Promo[] = [
  {
    id: "akcija-bacti",
    kind: "time",
    label: "Akcija Bacti + 10%",
    sku: "bacti",
    percent: 10,
    validFrom: "2026-11-01",
    validTo: "2026-12-31",
    groups: ["ugostiteljstvo", "industrija"],
  },
  {
    id: "akcija-vrednost",
    kind: "value",
    label: "Popust 4% na porudžbinu preko 15.000 RSD",
    percent: 4,
    validFrom: "2026-01-01",
    validTo: "2026-12-31",
    minNet: 15000,
  },
];

export function skuByCode(sku: string) {
  return tradeSkus.find((item) => item.sku === sku);
}

function roundMoney(value: number) {
  return Math.round(value);
}

function active(from: string, to: string, day: string) {
  return day >= from && day <= to;
}

export type PricedLine = {
  sku: string;
  name: string;
  qty: number;
  unit: string;
  listNet: number;
  unitNet: number;
  discountPercent: number;
  discountLabel: string;
  source: "ugovor" | "grupa" | "osnovni";
  lineNet: number;
  vat: number;
  lineGross: number;
  availability: string;
  orderMode: OrderMode;
  image: string;
};

export type CompanyPriceContext = {
  id: string;
  group: CustomerGroup;
};

export function dayStamp(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function listNetFor(
  item: TradeSku,
  company: CompanyPriceContext,
  contracts: ContractPrice[],
  day: string,
) {
  const contract = contracts.find(
    (row) => row.companyId === company.id && row.sku === item.sku && active(row.validFrom, row.validTo, day),
  );
  if (contract) return { listNet: contract.unitNet, source: "ugovor" as const, allowExtra: false };
  if (item.baseNet == null) return null;
  const factor = groups[company.group].factor;
  const source = factor === 1 ? "osnovni" as const : "grupa" as const;
  return { listNet: roundMoney(item.baseNet * factor), source, allowExtra: true };
}

function lineDiscount(
  item: TradeSku,
  qty: number,
  listNet: number,
  allowExtra: boolean,
  company: CompanyPriceContext,
  promos: Promo[],
  day: string,
) {
  if (!allowExtra) return { unitNet: listNet, percent: 0, label: "Ugovorena cena" };
  let unitNet = listNet;
  let percent = 0;
  let label = "Bez dodatnog popusta";
  if (item.allowQtyBreak) {
    const hit = qtyBreaks
      .filter((row) => row.sku === item.sku && qty >= row.minQty)
      .sort((a, b) => b.minQty - a.minQty)[0];
    if (hit) {
      unitNet = roundMoney(listNet * (100 - hit.percent) / 100);
      percent = hit.percent;
      label = `Količinski rabat ${hit.percent}%`;
    }
  }
  if (item.allowPromo) {
    const timed = promos.filter(
      (promo) =>
        promo.kind === "time" &&
        promo.sku === item.sku &&
        active(promo.validFrom, promo.validTo, day) &&
        (!promo.groups || promo.groups.includes(company.group)) &&
        (!promo.companyIds || promo.companyIds.includes(company.id)),
    );
    for (const promo of timed) {
      const next = roundMoney(listNet * (100 - promo.percent) / 100);
      if (next < unitNet) {
        unitNet = next;
        percent = promo.percent;
        label = promo.label;
      }
    }
  }
  return { unitNet, percent, label };
}

export function priceLines(
  company: CompanyPriceContext,
  rows: { sku: string; qty: number }[],
  contracts: ContractPrice[],
  promos: Promo[],
  day = dayStamp(),
) {
  const draft: PricedLine[] = [];
  for (const row of rows) {
    const item = skuByCode(row.sku);
    const qty = row.qty;
    if (!item || !Number.isInteger(qty) || qty < 1 || item.baseNet == null && item.orderMode === "buy") continue;
    const listed = listNetFor(item, company, contracts, day);
    if (!listed) continue;
    const discount = lineDiscount(item, qty, listed.listNet, listed.allowExtra, company, promos, day);
    const lineNet = discount.unitNet * qty;
    const vat = roundMoney(lineNet * VAT_RATE);
    draft.push({
      sku: item.sku,
      name: item.name,
      qty,
      unit: item.unit,
      listNet: listed.listNet,
      unitNet: discount.unitNet,
      discountPercent: discount.percent,
      discountLabel: discount.label,
      source: listed.source,
      lineNet,
      vat,
      lineGross: lineNet + vat,
      availability: item.availability,
      orderMode: item.orderMode,
      image: item.image,
    });
  }
  const eligibleNet = draft.filter((line) => line.source !== "ugovor" && skuByCode(line.sku)?.allowPromo).reduce((sum, line) => sum + line.lineNet, 0);
  const valuePromo = promos.find(
    (promo) =>
      promo.kind === "value" &&
      active(promo.validFrom, promo.validTo, day) &&
      (promo.minNet ?? 0) <= eligibleNet &&
      (!promo.groups || promo.groups.includes(company.group)) &&
      (!promo.companyIds || promo.companyIds.includes(company.id)),
  );
  if (valuePromo) {
    const withValue = draft.reduce((sum, line) => {
      if (line.source === "ugovor" || !skuByCode(line.sku)?.allowPromo) return sum + line.lineNet;
      return sum + roundMoney(line.listNet * (100 - valuePromo.percent) / 100) * line.qty;
    }, 0);
    const current = draft.reduce((sum, line) => sum + line.lineNet, 0);
    if (withValue < current) {
      for (const line of draft) {
        if (line.source === "ugovor" || !skuByCode(line.sku)?.allowPromo) continue;
        line.unitNet = roundMoney(line.listNet * (100 - valuePromo.percent) / 100);
        line.discountPercent = valuePromo.percent;
        line.discountLabel = valuePromo.label;
        line.lineNet = line.unitNet * line.qty;
        line.vat = roundMoney(line.lineNet * VAT_RATE);
        line.lineGross = line.lineNet + line.vat;
      }
    }
  }
  const net = draft.reduce((sum, line) => sum + line.lineNet, 0);
  const vat = draft.reduce((sum, line) => sum + line.vat, 0);
  return { lines: draft, net, vat, gross: net + vat };
}
