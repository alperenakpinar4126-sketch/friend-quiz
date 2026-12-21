"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import { PRESET_QUESTIONS } from "@/data/presets";
import { useLocale } from "./LocaleProvider";
import type { Locale } from "@/i18n/messages";

const MINI_IDS = ["v_time", "v_pet", "v_season", "v_taste", "v_plan"];

const TRY_LABELS: Record<Locale, string> = {
  tr: "Hemen dene (1 tık)",
  en: "Try it now (1 tap)",
  zh: "马上试试（点一下）",
  es: "Pruébalo ahora (1 toque)",
  hi: "अभी आज़माएं (1 टैप)",
  ar: "جرّبه الآن (نقرة واحدة)",
  pt: "Teste agora (1 toque)",
  fr: "Essaie maintenant (1 clic)",
  de: "Jetzt testen (1 Klick)",
  ko: "바로 해보기 (1탭)",
  ru: "Попробуй (1 клик)",
  ja: "今すぐ試す（1タップ）",
};

const RESULT_LABELS: Record<Locale, string> = {
  tr: "Süper! Şimdi kendi testini oluştur ve arkadaşlarını ölç!",
  en: "Nice! Now create your own quiz and test your friends!",
  zh: "太棒了！现在创建你的专属测试，考考朋友吧！",
  es: "¡Genial! Ahora crea tu test y reta a tus amigos.",
  hi: "बढ़िया! अब अपना क्विज़ बनाएं और दोस्तों को टेस्ट करें!",
  ar: "رائع! الآن أنشئ اختبارك واختبر أصدقاءك!",
  pt: "Boa! Agora crie seu quiz e desafie seus amigos!",
  fr: "Super ! Crée ton propre quiz et défie tes amis !",
  de: "Stark! Erstelle jetzt dein eigenes Quiz für deine Freunde!",
  ko: "좋아요! 이제 나만의 퀴즈를 만들어 친구들을 테스트하세요!",
  ru: "Круто! Теперь создай свой тест и проверь друзей!",
  ja: "ナイス！次は自分のクイズを作って友達を試そう！",
};

export function HeroMiniQuiz() {
  const { locale, t } = useLocale();
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const q =
    PRESET_QUESTIONS.find((p) => p.id === MINI_IDS[idx]) ??
    PRESET_QUESTIONS.find((p) => p.mode === "versus")!;

  const handlePick = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
  };

  const handleNext = () => {
    setPicked(null);
    setIdx((prev) => (prev + 1) % MINI_IDS.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.18 }}
      className="mx-auto mt-10 w-full max-w-lg rounded-3xl border border-fuchsia-400/35 bg-white/[0.07] p-5 text-center shadow-2xl shadow-fuchsia-500/15 backdrop-blur-xl sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between text-xs font-bold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-cyan-200">
          <Sparkles className="h-3.5 w-3.5" />
          {TRY_LABELS[locale]}
        </span>
        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1 text-white/60 transition hover:text-white"
          title="Next"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>
            {idx + 1}/{MINI_IDS.length}
          </span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <div className="text-3xl">{q.emoji}</div>
          <h3 className="mt-1.5 text-lg font-black text-white sm:text-xl">
            {q.text[locale]}
          </h3>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {q.options[locale].map((opt, optIdx) => {
              const isSelected = picked === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handlePick(optIdx)}
                  className={`rounded-2xl border px-3 py-3 text-sm font-extrabold transition ${
                    isSelected
                      ? "scale-[1.03] border-emerald-400 bg-emerald-500/25 text-white shadow-lg shadow-emerald-500/20"
                      : picked !== null
                        ? "border-white/5 bg-black/20 text-white/45"
                        : "border-white/15 bg-black/30 text-white hover:border-fuchsia-400/70 hover:bg-white/10"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 space-y-3 border-t border-white/10 pt-4"
            >
              <p className="text-xs font-bold text-emerald-200 sm:text-sm">
                {RESULT_LABELS[locale]}
              </p>
              <Link
                href="/create"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 py-3 text-sm font-extrabold text-white shadow-lg transition hover:scale-[1.02]"
              >
                <span>{t.createCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
