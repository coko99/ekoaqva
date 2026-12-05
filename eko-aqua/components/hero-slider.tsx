"use client";

import { useEffect, useState } from "react";
import { t } from "@/lib/paths";
import { useScenes } from "@/lib/use-photos";
import type { Locale } from "@/lib/types";

const slides = [useScenes[0], useScenes[3], useScenes[4], useScenes[5]];

export function HeroSlider({ locale }: { locale: Locale }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[1.7rem] bg-[#e3f5f7] shadow-[0_18px_40px_rgba(9,39,72,0.12)] sm:aspect-video">
      {slides.map((scene, slide) =>
        slide === index ? (
          <img
            key={scene.src}
            src={scene.src}
            alt={t(scene.alt, locale)}
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null,
      )}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-[#092748]/45 px-2 py-1.5">
        {slides.map((scene, slide) => (
          <button
            key={scene.src}
            type="button"
            aria-label={t(scene.alt, locale)}
            className="h-6 rounded-full"
            style={{
              width: slide === index ? 28 : 24,
              background: slide === index ? "#ffffff" : "rgba(255,255,255,0.55)",
            }}
            onClick={() => setIndex(slide)}
          />
        ))}
      </div>
    </div>
  );
}
