import type { Copy } from "@/lib/types";

export type UseScene = {
  src: string;
  sku?: string;
  lineId: string;
  alt: Copy;
};

export const useScenes: UseScene[] = [
  {
    src: "/media/upotreba/dezanol-plus-500ml.webp",
    sku: "dezanol-05",
    lineId: "dezanol",
    alt: { sr: "Dezanol Plus 0,5 l na stolu u kancelariji", en: "Dezanol Plus 0.5 l on an office table" },
  },
  {
    src: "/media/upotreba/dezanol-plus-200ml.webp",
    sku: "dezanol-02",
    lineId: "dezanol",
    alt: { sr: "Dezanol Plus 0,2 l na kuhinjskom pultu", en: "Dezanol Plus 0.2 l on a kitchen counter" },
  },
  {
    src: "/media/upotreba/dezanol-plus-10l.webp",
    sku: "dezanol-10",
    lineId: "dezanol",
    alt: { sr: "Dezanol Plus 10 l u hodniku objekta", en: "Dezanol Plus 10 l in a building hallway" },
  },
  {
    src: "/media/upotreba/anticalc.webp",
    sku: "anticalc",
    lineId: "anticalc",
    alt: { sr: "Anticalc ugrađen na cev pored bojlera", en: "Anticalc fitted on a pipe beside a boiler" },
  },
  {
    src: "/media/upotreba/bacti-plus.webp",
    sku: "bacti",
    lineId: "bacti",
    alt: { sr: "Bacti + u dvorištu, pored septičke jame", en: "Bacti + in a yard, beside a septic cover" },
  },
  {
    src: "/media/upotreba/clavis-mg-sprej-110ml.webp",
    sku: "clavis-110",
    lineId: "clavis",
    alt: { sr: "Clavis Mg 110 ml na klupi u teretani", en: "Clavis Mg 110 ml on a gym bench" },
  },
  {
    src: "/media/upotreba/clavis-mg-sprej-250ml.webp",
    sku: "clavis-250",
    lineId: "clavis",
    alt: { sr: "Clavis Mg 250 ml", en: "Clavis Mg 250 ml" },
  },
  {
    src: "/media/upotreba/clavis-mg-sprej-30ml.webp",
    sku: "clavis-30",
    lineId: "clavis",
    alt: { sr: "Clavis Mg 30 ml na planinarskoj klupi", en: "Clavis Mg 30 ml on a hiking bench" },
  },
];

const linePhoto: Record<string, string> = {
  dezanol: "/media/upotreba/dezanol-plus-500ml.webp",
  anticalc: "/media/upotreba/anticalc.webp",
  bacti: "/media/upotreba/bacti-plus.webp",
  clavis: "/media/upotreba/clavis-mg-sprej-110ml.webp",
};

export function sceneForLine(lineId: string) {
  const src = linePhoto[lineId];
  return src ? useScenes.find((scene) => scene.src === src) : undefined;
}

export function sceneForItem(sku: string) {
  return useScenes.find((scene) => scene.sku === sku);
}
