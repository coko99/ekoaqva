export type Locale = "sr" | "en";

export type Copy = { sr: string; en: string };

export type GalleryImage = { src: string; alt: Copy };

export type LineSection = {
  id: string;
  sr: string;
  en: string;
  title: Copy;
  body: Copy[];
};

export type Line = {
  id: string;
  purpose: "dezinfekcija" | "kamenac" | "otpadne" | "septicke" | "doziranje" | "clavis";
  name: string;
  summary: Copy;
  lead: Copy;
  points: Copy[];
  body: Copy[];
  applications: Copy[];
  action: "buy" | "quote" | "both";
  image: string;
  gallery: GalleryImage[];
  sections: LineSection[];
  specs?: { label: Copy; cold: string; hot: string }[];
};

export type ShopItem = {
  sku: string;
  lineId: string;
  slug: string;
  category: string;
  enCategory: string;
  name: Copy;
  price: number | null;
  buyable: boolean;
  image: string;
  gallery: GalleryImage[];
  summary: Copy;
};

export type DocItem = {
  id: string;
  lineId: string;
  title: Copy;
  kind: Copy;
  issuer: Copy;
  version: Copy;
  href: string;
};

export type NewsItem = {
  slug: string;
  date: string;
  title: Copy;
  image: string;
  body: Copy[];
};

export type ReferenceGroup = {
  id: string;
  title: Copy;
  names: string[];
};
