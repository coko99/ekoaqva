"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function DropLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    window.clearTimeout(timer.current);
    setVisible(false);
  }, [pathname]);

  useEffect(() => {
    if (reducedMotion()) return;
    if (document.readyState !== "complete") {
      setVisible(true);
      const hide = () => setVisible(false);
      window.addEventListener("load", hide, { once: true });
      return () => window.removeEventListener("load", hide);
    }
  }, []);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.origin !== window.location.origin) return;
      if (anchor.hash && anchor.pathname === window.location.pathname) return;
      if (reducedMotion()) return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setVisible(true), 180);
    }
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(timer.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center" role="status" aria-live="polite">
      <span className="sr-only">Učitavanje</span>
      <svg viewBox="0 0 64 84" className="h-16 w-12 drop-shadow-[0_0_18px_rgba(90,190,255,0.55)]" aria-hidden>
        <defs>
          <clipPath id="eko-drop">
            <path d="M32 4C32 4 6 36 6 54a26 26 0 0 0 52 0C58 36 32 4 32 4z" />
          </clipPath>
        </defs>
        <path d="M32 4C32 4 6 36 6 54a26 26 0 0 0 52 0C58 36 32 4 32 4z" fill="#0c3348" stroke="#8adfff" strokeWidth="2" />
        <g clipPath="url(#eko-drop)">
          <rect className="drop-fill" x="0" width="64" height="84" fill="#3aa0e8" />
        </g>
      </svg>
    </div>
  );
}
