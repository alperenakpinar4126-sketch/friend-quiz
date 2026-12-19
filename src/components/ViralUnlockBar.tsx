"use client";

import { Crown, Flame, Lock, Sparkles, Unlock } from "lucide-react";
import type { Attempt } from "@/lib/quiz-store";
import { useLocale } from "./LocaleProvider";

interface ViralUnlockBarProps {
  attempts: Attempt[];
  target?: number;
}

export function ViralUnlockBar({ attempts, target = 6 }: ViralUnlockBarProps) {
  const { t } = useLocale();
  const count = attempts.length;
  const pct = Math.min(100, Math.round((count / target) * 100));
  const remaining = Math.max(0, target - count);

  const avgAccuracy =
    count > 0
      ? Math.round(
          attempts.reduce((sum, a) => {
            if (a.totalQuestions <= 0) return sum;
            return sum + (a.correctCount / a.totalQuestions) * 100;
          }, 0) / count
        )
      : 0;

  const topPlayer =
    count > 0 ? [...attempts].sort((a, b) => b.score - a.score)[0] : null;
  const streakKing =
    count > 0
      ? [...attempts].sort((a, b) => b.bestStreak - a.bestStreak)[0]
      : null;

  const hasMilestone3 = count >= 3;
  const hasMilestone6 = count >= target;

  return (
    <div className="space-y-4 rounded-3xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-black text-white">
          {hasMilestone6 ? (
            <Unlock className="h-5 w-5 text-emerald-300" />
          ) : (
            <Lock className="h-5 w-5 text-fuchsia-300" />
          )}
          <span>{t.unlockTitle}</span>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black text-cyan-200">
          {count} / {target} {t.unlockProgress}
        </span>
      </div>

      {/* Progress bar */}
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-black/35">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            hasMilestone6
              ? "bg-gradient-to-r from-emerald-400 via-cyan-400 to-fuchsia-400"
              : "bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400"
          }`}
          style={{ width: `${Math.max(4, pct)}%` }}
        />
      </div>

      <p className="text-xs font-semibold text-white/75">
        {hasMilestone6
          ? t.unlockComplete
          : `${remaining} ${t.unlockMoreNeeded}`}
      </p>

      {/* Milestones */}
      <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
        <div
          className={`rounded-2xl border px-2 py-2 ${
            count >= 1
              ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
              : "border-white/10 bg-black/20 text-white/50"
          }`}
        >
          <div>1/6</div>
          <div className="mt-0.5 truncate">{t.milestone1}</div>
        </div>
        <div
          className={`rounded-2xl border px-2 py-2 ${
            hasMilestone3
              ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-200"
              : "border-white/10 bg-black/20 text-white/50"
          }`}
        >
          <div>3/6</div>
          <div className="mt-0.5 truncate">{t.milestone3}</div>
        </div>
        <div
          className={`rounded-2xl border px-2 py-2 ${
            hasMilestone6
              ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
              : "border-white/10 bg-black/20 text-white/50"
          }`}
        >
          <div>6/6</div>
          <div className="mt-0.5 truncate">{t.milestone6}</div>
        </div>
      </div>

      {/* Milestone 3 reward: Group Average */}
      {hasMilestone3 && (
        <div className="flex items-center justify-between rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-3 text-sm">
          <span className="flex items-center gap-2 font-bold text-cyan-100">
            <Sparkles className="h-4 w-4 text-cyan-300" />
            {t.groupAverageLabel}
          </span>
          <span className="font-black text-cyan-200">{avgAccuracy}%</span>
        </div>
      )}

      {/* Milestone 6 reward: Secret Insights */}
      {hasMilestone6 && topPlayer && streakKing ? (
        <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-500/15 via-fuchsia-500/10 to-cyan-500/15 p-4">
          <div className="mb-3 text-sm font-black text-amber-200">
            {t.insightsUnlockedTitle}
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-black/25 p-3">
              <Crown className="h-5 w-5 shrink-0 text-amber-300" />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-white/65">
                  {t.topSoulmateLabel}
                </div>
                <div className="truncate text-sm font-black text-white">
                  {topPlayer.playerAvatar} {topPlayer.playerName} (
                  {topPlayer.score})
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-black/25 p-3">
              <Flame className="h-5 w-5 shrink-0 text-orange-400" />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-white/65">
                  {t.streakKingLabel}
                </div>
                <div className="truncate text-sm font-black text-white">
                  {streakKing.playerAvatar} {streakKing.playerName} (🔥{" "}
                  {streakKing.bestStreak})
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-white/15 bg-black/20 p-3.5 text-start">
          <Lock className="h-5 w-5 shrink-0 text-white/45" />
          <div>
            <div className="text-xs font-black text-white/80">
              {t.insightsLockedTitle}
            </div>
            <div className="text-[11px] text-white/55">
              {t.insightsLockedDesc}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
