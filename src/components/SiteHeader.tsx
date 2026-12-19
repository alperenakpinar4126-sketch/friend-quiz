"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Globe, Sparkles, Check, LayoutList } from "lucide-react";
import { LOCALES } from "@/i18n/messages";
import { useLocale } from "./LocaleProvider";

export function SiteHeader() {
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0d1f]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400 shadow-lg shadow-fuchsia-500/30 transition-transform group-hover:scale-105">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight text-white">
              {t.brand}
            </span>
            <span className="hidden text-[11px] font-medium text-white/60 sm:block">
              {t.tagline}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <LayoutList className="h-4 w-4 text-fuchsia-300" />
            <span className="hidden sm:inline">{t.navMyQuizzes}</span>
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
              aria-label="Change language"
            >
              <Globe className="h-4 w-4 text-cyan-300" />
              <span>{current.flag}</span>
              <span className="hidden sm:inline">{current.name}</span>
            </button>

            {open && (
              <div className="absolute end-0 mt-2 w-48 overflow-hidden rounded-2xl border border-white/15 bg-[#151833]/95 p-1.5 shadow-2xl backdrop-blur-xl">
                {LOCALES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLocale(item.code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                      item.code === locale
                        ? "bg-white/15 text-white"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span>{item.flag}</span>
                      <span>{item.name}</span>
                    </span>
                    {item.code === locale && (
                      <Check className="h-4 w-4 text-cyan-300" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
