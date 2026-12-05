"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import type { Locale } from "@/lib/types";

const MIN_MS = 1500;
const MAX_MS = 2600;
const HOLD_MS = 220;
const FADE_MS = 380;

const lines: Record<Locale, string[]> = {
  sr: [
    "Čista voda počinje ovde.",
    "Dezinfekcija blagog mirisa.",
    "Manje kamenca, mirnije cevi.",
    "Površine spremne za rad.",
    "Sveže, bez oštrog mirisa.",
    "Voda koja ostavlja manje taloga.",
    "Čistoća koju vidi i gost.",
    "Objekat spreman, vazduh lakši.",
  ],
  en: [
    "Clean water starts here.",
    "Disinfection with a mild scent.",
    "Less scale, calmer pipes.",
    "Surfaces ready for work.",
    "Fresh, without a harsh smell.",
    "Water that leaves less deposit.",
    "Cleanliness a guest can see.",
    "A ready building, lighter air.",
  ],
};

export function DropLoader({ locale }: { locale: Locale }) {
  const [progress, setProgress] = useState(0);
  const [line, setLine] = useState("");
  const status = locale === "en" ? "Loading" : "Učitavanje";
  const shown = Math.round(progress);

  useLayoutEffect(() => {
    const pool = lines[locale];
    const timer = window.setTimeout(() => {
      setLine(pool[Math.floor(Math.random() * pool.length)] ?? pool[0]);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [locale]);

  useEffect(() => {
    const boot = document.getElementById("eas-intro-boot");
    if (!boot) return;

    const started = (window as Window & { __easIntroAt?: number }).__easIntroAt || Date.now();
    const timers: number[] = [];
    let exited = false;
    let loaded = document.readyState === "complete";
    let value = 0;
    let frame = 0;
    let fullAt = 0;

    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const beginExit = () => {
      if (exited) return;
      exited = true;
      window.cancelAnimationFrame(frame);
      setProgress(100);
      const page = document.querySelector(".eas-page");
      const overlay = document.querySelector(".eas-preloader");
      if (page instanceof HTMLElement) {
        page.style.transition = "filter 0.4s ease";
        page.style.filter = "blur(0px)";
      }
      if (overlay instanceof HTMLElement) {
        overlay.style.transition = "opacity 0.4s ease";
        overlay.style.opacity = "0";
      }
      later(() => {
        boot.remove();
        if (page instanceof HTMLElement) page.style.filter = "";
        if (overlay instanceof HTMLElement) {
          overlay.style.opacity = "";
          overlay.style.transition = "";
        }
        try {
          sessionStorage.setItem("eas-intro", "1");
        } catch {
          /* private mode */
        }
      }, FADE_MS);
    };

    const tick = () => {
      if (exited) return;
      const elapsed = Date.now() - started;
      if (elapsed >= MAX_MS) {
        beginExit();
        return;
      }
      value = Math.min(loaded ? 100 : 90, (elapsed / MIN_MS) * (loaded ? 100 : 90));
      setProgress(value);
      if (loaded && value >= 99.5 && elapsed >= MIN_MS) {
        value = 100;
        setProgress(100);
        if (!fullAt) fullAt = Date.now();
        if (Date.now() - fullAt >= HOLD_MS) {
          beginExit();
          return;
        }
      }
      frame = window.requestAnimationFrame(tick);
    };

    const onReady = () => {
      loaded = true;
    };

    if (!loaded) window.addEventListener("load", onReady, { once: true });
    frame = window.requestAnimationFrame(tick);

    return () => {
      exited = true;
      window.cancelAnimationFrame(frame);
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("load", onReady);
    };
  }, [locale]);

  return (
    <div className="eas-preloader" role="status" aria-live="polite">
      <span className="sr-only">
        {status} {shown}%
      </span>
      <div className="eas-stage">
        <img className="eas-drop" src="/media/aqua-avatar.webp" alt="" width={531} height={640} />
        <img className="eas-mark" src="/media/EA-logo.png" alt="Eko Aqua System" width={242} height={90} />
        <p className="eas-line">{line}</p>
        <p className="eas-percent" aria-hidden="true">
          {shown}%
        </p>
        <div
          className="eas-meter"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={shown}
          aria-label={status}
        >
          <span style={{ width: `${shown}%` }} />
        </div>
      </div>
    </div>
  );
}
