"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, Sparkles } from "lucide-react";
import { THEMES, type Quiz } from "@/lib/quiz-store";
import type { BadgeKey } from "@/i18n/messages";
import { useLocale } from "./LocaleProvider";

interface ScoreCardProps {
  quiz: Quiz;
  playerName: string;
  playerAvatar: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  bestStreak: number;
  badgeKey: BadgeKey;
}

export function ScoreCard({
  quiz,
  playerName,
  playerAvatar,
  score,
  correctCount,
  totalQuestions,
  bestStreak,
  badgeKey,
}: ScoreCardProps) {
  const { t } = useLocale();
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const theme = THEMES[quiz.theme];
  const badge = t.badges[badgeKey];
  const accuracy =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement("a");
      link.download = `quizpop-${quiz.creatorName}-${playerName}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // ignore export errors
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        ref={cardRef}
        className={`relative w-full max-w-sm overflow-hidden rounded-3xl bg-gradient-to-br ${theme.gradient} p-6 text-white shadow-2xl`}
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-black/20 blur-2xl" />

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2 rounded-full bg-black/25 px-3 py-1 text-xs font-bold backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.brand}</span>
          </div>
          <span className="text-xs font-semibold text-white/90">
            {quiz.creatorAvatar} {quiz.creatorName}
          </span>
        </div>

        <div className="relative my-6 text-center">
          <div className="mx-auto mb-2 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 text-5xl shadow-inner backdrop-blur-sm">
            {badge.emoji}
          </div>
          <h3 className="text-2xl font-black tracking-tight">{badge.title}</h3>
          <p className="mt-1 text-sm font-medium text-white/90">
            {badge.subtitle}
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-2 rounded-2xl bg-black/25 p-3 text-center backdrop-blur-sm">
          <div>
            <div className="text-xl font-black">{score}</div>
            <div className="text-[11px] font-medium text-white/75">
              {t.pointsLabel}
            </div>
          </div>
          <div className="border-x border-white/15">
            <div className="text-xl font-black">{accuracy}%</div>
            <div className="text-[11px] font-medium text-white/75">
              {t.accuracy}
            </div>
          </div>
          <div>
            <div className="text-xl font-black">🔥 {bestStreak}</div>
            <div className="text-[11px] font-medium text-white/75">
              {t.bestStreak}
            </div>
          </div>
        </div>

        <div className="relative mt-5 flex items-center justify-between border-t border-white/20 pt-3 text-xs font-semibold text-white/90">
          <span>
            {playerAvatar} {playerName}
          </span>
          <span>
            {correctCount}/{totalQuestions}
          </span>
        </div>
        <div className="relative mt-2 text-center text-[10px] font-medium text-white/75">
          {t.cardFooter}
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/20 disabled:opacity-60"
      >
        <Download className="h-4 w-4" />
        <span>{downloading ? t.downloading : t.downloadCard}</span>
      </button>
    </div>
  );
}
