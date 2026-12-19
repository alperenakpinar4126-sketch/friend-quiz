"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ClipboardCheck,
  Copy,
  MessageCircle,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { AdSlot } from "@/components/AdSlot";
import {
  deleteQuizLocal,
  getAttempts,
  getOwnerToken,
  getSavedQuizzes,
  THEMES,
  type Attempt,
  type Quiz,
} from "@/lib/quiz-store";

export default function DashboardPage() {
  const { t } = useLocale();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attemptsByQuiz, setAttemptsByQuiz] = useState<Record<string, Attempt[]>>({});
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadAll = async () => {
    setLoading(true);
    const saved = getSavedQuizzes();
    setQuizzes(saved);

    const map: Record<string, Attempt[]> = {};
    await Promise.all(
      saved.map(async (quiz) => {
        const local = getAttempts(quiz.id);
        map[quiz.id] = local;
        try {
          const token = getOwnerToken(quiz.id) ?? quiz.ownerToken ?? "";
          const qs = new URLSearchParams({ quizId: quiz.id });
          if (token) qs.set("ownerToken", token);
          const res = await fetch(`/api/attempts?${qs.toString()}`, {
            cache: "no-store",
          });
          if (res.ok) {
            const remote = (await res.json()) as Attempt[];
            const merged = new Map<string, Attempt>();
            for (const item of local) merged.set(item.id, item);
            for (const item of remote) merged.set(item.id, item);
            map[quiz.id] = Array.from(merged.values()).sort(
              (a, b) => b.score - a.score
            );
          }
        } catch {
          // keep local attempts if offline
        }
      })
    );
    setAttemptsByQuiz(map);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const stats = useMemo(() => {
    let totalPlayers = 0;
    let pendingGrades = 0;
    for (const q of quizzes) {
      const list = attemptsByQuiz[q.id] ?? [];
      totalPlayers += list.length;
      if (q.mode === "open") {
        pendingGrades += list.filter((a) => a.status === "pending").length;
      }
    }
    return { totalQuizzes: quizzes.length, totalPlayers, pendingGrades };
  }, [quizzes, attemptsByQuiz]);

  const handleCopy = async (quizId: string) => {
    const url = `${window.location.origin}/play/${quizId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(quizId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleDelete = async (quiz: Quiz) => {
    if (!window.confirm(t.confirmDeleteQuiz)) return;
    setDeletingId(quiz.id);
    try {
      const token = getOwnerToken(quiz.id) ?? quiz.ownerToken ?? "";
      const qs = token ? `?ownerToken=${encodeURIComponent(token)}` : "";
      await fetch(`/api/quizzes/${encodeURIComponent(quiz.id)}${qs}`, {
        method: "DELETE",
      });
    } catch {
      // still remove locally even if offline
    }
    deleteQuizLocal(quiz.id);
    setQuizzes((prev) => prev.filter((q) => q.id !== quiz.id));
    setAttemptsByQuiz((prev) => {
      const next = { ...prev };
      delete next[quiz.id];
      return next;
    });
    setDeletingId(null);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            {t.dashboardTitle}
          </h1>
          <p className="mt-1.5 text-sm text-white/70">{t.dashboardSubtitle}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-fuchsia-500/25 transition hover:scale-105 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>{t.createCta}</span>
          </Link>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-3xl border border-white/15 bg-white/[0.06] p-4 text-center backdrop-blur-xl sm:p-5">
          <div className="text-2xl font-black text-white sm:text-3xl">
            {stats.totalQuizzes}
          </div>
          <div className="mt-1 text-xs font-semibold text-white/65">
            {t.totalQuizzesStat}
          </div>
        </div>
        <div className="rounded-3xl border border-cyan-400/25 bg-cyan-500/[0.08] p-4 text-center backdrop-blur-xl sm:p-5">
          <div className="text-2xl font-black text-cyan-200 sm:text-3xl">
            {stats.totalPlayers}
          </div>
          <div className="mt-1 text-xs font-semibold text-white/65">
            {t.totalPlayersStat}
          </div>
        </div>
        <div className="rounded-3xl border border-amber-400/25 bg-amber-500/[0.08] p-4 text-center backdrop-blur-xl sm:p-5">
          <div className="text-2xl font-black text-amber-200 sm:text-3xl">
            {stats.pendingGrades}
          </div>
          <div className="mt-1 text-xs font-semibold text-white/65">
            {t.pendingGradesStat}
          </div>
        </div>
      </div>

      {/* Empty state */}
      {!loading && quizzes.length === 0 && (
        <div className="rounded-3xl border border-dashed border-white/20 bg-white/[0.04] p-10 text-center">
          <div className="text-4xl">📋</div>
          <h2 className="mt-3 text-xl font-black text-white">
            {t.dashboardEmptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/65">
            {t.dashboardEmptyDesc}
          </p>
          <Link
            href="/create"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 px-6 py-3 text-sm font-extrabold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>{t.createCta}</span>
          </Link>
        </div>
      )}

      {/* Quizzes list */}
      <div className="space-y-5">
        {quizzes.map((quiz) => {
          const theme = THEMES[quiz.theme];
          const participants = attemptsByQuiz[quiz.id] ?? [];
          const pendingCount =
            quiz.mode === "open"
              ? participants.filter((a) => a.status === "pending").length
              : 0;
          const pct = Math.min(100, Math.round((participants.length / 6) * 100));
          const origin =
            typeof window !== "undefined" ? window.location.origin : "";
          const shareUrl = `${origin}/play/${quiz.id}`;
          const waHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(
            `${quiz.creatorName}: ${t.tplGroupText}\n${shareUrl}`
          )}`;

          const modeBadge =
            quiz.mode === "open"
              ? t.openTitle
              : quiz.mode === "versus"
                ? t.versusTitle
                : t.classicTitle;

          return (
            <div
              key={quiz.id}
              className="rounded-3xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-xl sm:p-6"
            >
              {/* Quiz top row */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.gradient} text-2xl shadow-lg`}
                  >
                    {quiz.creatorAvatar}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-black text-white">
                        {quiz.creatorName}
                      </h2>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-white/80">
                        {modeBadge}
                      </span>
                      {pendingCount > 0 && (
                        <span className="rounded-full bg-amber-500/25 px-2.5 py-0.5 text-[11px] font-black text-amber-200">
                          {pendingCount} {t.pendingBadge}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-white/60">
                      <span>
                        {quiz.questions.length} {t.questionsCount}
                      </span>
                      <span className="font-mono text-white/45">/{quiz.id}</span>
                      <span className="inline-flex items-center gap-1 text-cyan-200">
                        <Users className="h-3.5 w-3.5" />
                        {participants.length} / 6
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(quiz.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
                  >
                    {copiedId === quiz.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedId === quiz.id ? t.copied : t.copyLink}</span>
                  </button>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-400"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <Link
                    href={`/play/${quiz.id}?owner=1${
                      getOwnerToken(quiz.id) ?? quiz.ownerToken
                        ? `&key=${encodeURIComponent(
                            getOwnerToken(quiz.id) ?? quiz.ownerToken ?? ""
                          )}`
                        : ""
                    }`}
                    className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${theme.gradient} px-4 py-2 text-xs font-extrabold text-white`}
                  >
                    {quiz.mode === "open" ? (
                      <ClipboardCheck className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5 fill-current" />
                    )}
                    <span>
                      {quiz.mode === "open"
                        ? t.openGradeAction
                        : t.answerReview}
                    </span>
                  </Link>
                  <button
                    type="button"
                    disabled={deletingId === quiz.id}
                    onClick={() => handleDelete(quiz)}
                    title={t.deleteQuiz}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/30 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t.deleteQuiz}</span>
                  </button>
                </div>
              </div>

              {/* 6-friend mini bar */}
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-black/30">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${theme.gradient} transition-all duration-500`}
                  style={{ width: `${Math.max(3, pct)}%` }}
                />
              </div>

              {/* Participants list */}
              <div className="mt-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-white/55">
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  <span>{t.participantsTitle}</span>
                </div>
                {participants.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-white/10 bg-black/15 px-4 py-3 text-xs text-white/50">
                    {t.noParticipantsYet}
                  </p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {participants.map((entry, idx) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/25 px-3.5 py-2.5 text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="w-5 text-center text-xs font-black text-white/60">
                            {idx === 0
                              ? "🥇"
                              : idx === 1
                                ? "🥈"
                                : idx === 2
                                  ? "🥉"
                                  : idx + 1}
                          </span>
                          <span className="text-lg">{entry.playerAvatar}</span>
                          <span className="truncate font-bold text-white">
                            {entry.playerName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {quiz.mode === "open" && entry.status === "pending" ? (
                            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-black text-amber-200">
                              {t.pendingBadge}
                            </span>
                          ) : (
                            <>
                              <span className="text-[11px] text-white/55">
                                {entry.correctCount}/{entry.totalQuestions}
                              </span>
                              <span className="font-black text-cyan-300">
                                {entry.score}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom dashboard ad slot (hidden until AdSense is configured) */}
      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_DASHBOARD} format="horizontal" />
    </div>
  );
}
