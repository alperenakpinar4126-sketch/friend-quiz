"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  Check,
  X,
  ClipboardCheck,
  Send,
  Lock,
  MessageCircle,
} from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { ScoreCard } from "@/components/ScoreCard";
import { ViralUnlockBar } from "@/components/ViralUnlockBar";
import { AdSlot } from "@/components/AdSlot";
import {
  resolveQuestionEmoji,
  resolveQuestionOptions,
  resolveQuestionText,
} from "@/data/presets";
import {
  AVATARS,
  THEMES,
  decodeQuizPayload,
  getAttempts,
  getBadgeKey,
  getOwnerToken,
  getPlayedAttemptId,
  getQuizById,
  getTimeLimit,
  isDemoQuiz,
  markQuizPlayed,
  saveAttempt,
  saveOwnerToken,
  saveQuiz,
  updateAttemptScores,
  type Attempt,
  type Quiz,
} from "@/lib/quiz-store";

interface AnswerRecord {
  questionId: string;
  chosenIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  earned: number;
}

function PlayQuizContent() {
  const { locale, t } = useLocale();
  const routeParams = useParams<{ id: string }>();
  const id = routeParams?.id ?? "";
  const searchParams = useSearchParams();
  const encoded = searchParams.get("d");
  const openOwnerOnLoad = searchParams.get("owner") === "1";
  const ownerKeyParam = searchParams.get("key");
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const isOwner = Boolean(id === "demo-open" || ownerToken);

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loaded, setLoaded] = useState(false);

  const [phase, setPhase] = useState<
    "join" | "playing" | "submitted" | "owner" | "already" | "result"
  >("join");
  const [playerName, setPlayerName] = useState("");
  const [playerAvatar, setPlayerAvatar] = useState(AVATARS[1]);
  const [nameError, setNameError] = useState<string | null>(null);
  const [existingAttempt, setExistingAttempt] = useState<Attempt | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const [openDrafts, setOpenDrafts] = useState<string[]>([]);
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradingScores, setGradingScores] = useState<number[]>([]);
  const [gradeSavedNotice, setGradeSavedNotice] = useState(false);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [scoreUnlocked, setScoreUnlocked] = useState(false);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<Attempt[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      let found: Quiz | null = null;
      if (encoded) {
        found = decodeQuizPayload(encoded);
        if (found) saveQuiz(found);
      }
      if (!found) {
        found = getQuizById(id);
      }
      if (!found) {
        try {
          const res = await fetch(`/api/quizzes/${encodeURIComponent(id)}`);
          if (res.ok) {
            found = (await res.json()) as Quiz;
            saveQuiz(found);
          }
        } catch {
          // ignore network error
        }
      }
      if (!active) return;
      setQuiz(found);
      if (found) {
        if (ownerKeyParam) {
          saveOwnerToken(found.id, ownerKeyParam);
        }
        const resolvedOwnerToken =
          ownerKeyParam || getOwnerToken(found.id) || found.ownerToken || null;
        if (active) setOwnerToken(resolvedOwnerToken);
        const canActAsOwner =
          found.id === "demo-open" || Boolean(resolvedOwnerToken);
        const playedId = getPlayedAttemptId(found.id);

        let combined = getAttempts(found.id);
        setLeaderboard(combined);
        try {
          const qs = new URLSearchParams({ quizId: found.id });
          if (resolvedOwnerToken) {
            qs.set("ownerToken", resolvedOwnerToken);
          } else if (playedId) {
            qs.set("attemptId", playedId);
          }
          const res = await fetch(`/api/attempts?${qs.toString()}`, {
            cache: "no-store",
          });
          if (res.ok) {
            const remote = (await res.json()) as Attempt[];
            if (active) {
              if (found.id === "demo-open" && remote.length === 0) {
                setLeaderboard(combined);
              } else {
                const merged = new Map<string, Attempt>();
                if (canActAsOwner) {
                  for (const item of combined) merged.set(item.id, item);
                }
                for (const item of remote) merged.set(item.id, item);
                combined = Array.from(merged.values()).sort(
                  (a, b) => b.score - a.score
                );
                setLeaderboard(combined);
              }
            }
          }
        } catch {
          // ignore
        }

        if (active && openOwnerOnLoad && canActAsOwner) {
          setPhase("owner");
          if (combined.length > 0) {
            setGradingId(combined[0].id);
            setGradingScores(
              combined[0].ownerScores &&
                combined[0].ownerScores.length === found.questions.length
                ? combined[0].ownerScores
                : found.questions.map(() => 5)
            );
          }
        } else if (active && playedId) {
          const prevAttempt = combined.find((a) => a.id === playedId) ?? null;
          setExistingAttempt(prevAttempt);
          setPhase("already");
        }
      }
      setLoaded(true);
    }
    load();
    return () => {
      active = false;
    };
  }, [id, encoded, openOwnerOnLoad, ownerKeyParam]);

  const timeLimit = quiz ? getTimeLimit(quiz.mode) : 10;
  const currentQuestion = quiz ? quiz.questions[currentIdx] : null;
  const answered = selectedOption !== null || timedOut;

  // Countdown timer (only for timed modes)
  useEffect(() => {
    if (
      phase !== "playing" ||
      !quiz ||
      quiz.mode === "open" ||
      !currentQuestion ||
      answered
    )
      return;
    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }
    const timer = window.setTimeout(() => {
      setTimeLeft((prev) => Math.max(0, Number((prev - 0.1).toFixed(1))));
    }, 100);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, quiz, timeLeft, answered, currentIdx]);

  const startGame = () => {
    if (!quiz) return;
    const cleanedName = playerName.trim().toLowerCase();
    if (
      !isDemoQuiz(quiz.id) &&
      leaderboard.some((a) => a.playerName.trim().toLowerCase() === cleanedName)
    ) {
      setNameError(t.duplicateNameError);
      return;
    }
    setNameError(null);
    setCurrentIdx(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setScoreUnlocked(false);
    setAnswers([]);
    setOpenDrafts(quiz.questions.map(() => ""));
    setSelectedOption(null);
    setTimedOut(false);
    setTimeLeft(getTimeLimit(quiz.mode));
    setPhase("playing");
  };

  const openOwnerPanel = async () => {
    if (!quiz) return;
    const token = ownerToken || getOwnerToken(quiz.id) || quiz.ownerToken || null;
    if (quiz.id !== "demo-open" && !token) return;
    let combined = getAttempts(quiz.id);
    try {
      const qs = new URLSearchParams({ quizId: quiz.id });
      if (token) qs.set("ownerToken", token);
      const res = await fetch(`/api/attempts?${qs.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const remote = (await res.json()) as Attempt[];
        const merged = new Map<string, Attempt>();
        for (const item of combined) merged.set(item.id, item);
        for (const item of remote) merged.set(item.id, item);
        combined = Array.from(merged.values()).sort(
          (a, b) => b.score - a.score
        );
      }
    } catch {
      // keep local list if offline
    }
    setLeaderboard(combined);
    if (combined.length > 0) {
      setGradingId(combined[0].id);
      setGradingScores(
        combined[0].ownerScores &&
          combined[0].ownerScores.length === quiz.questions.length
          ? combined[0].ownerScores
          : quiz.questions.map(() => 5)
      );
    }
    setGradeSavedNotice(false);
    setPhase("owner");
  };

  const handleOpenNext = () => {
    if (!quiz) return;
    if (currentIdx + 1 >= quiz.questions.length) {
      const attempt: Attempt = {
        id: `att_${Date.now()}`,
        quizId: quiz.id,
        playerName: playerName.trim() || "Guest",
        playerAvatar,
        score: 0,
        correctCount: 0,
        totalQuestions: quiz.questions.length,
        bestStreak: 0,
        createdAt: Date.now(),
        status: "pending",
        openAnswers: openDrafts.map((s) => s.trim() || "—"),
        ownerScores: quiz.questions.map(() => 5),
      };
      saveAttempt(attempt);
      markQuizPlayed(quiz.id, attempt.id);
      setExistingAttempt(attempt);
      fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attempt),
      }).catch(() => {});
      setLeaderboard(getAttempts(quiz.id));
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      setPhase("submitted");
      return;
    }
    setCurrentIdx((prev) => prev + 1);
  };

  const handleSaveGrade = () => {
    if (!quiz) return;
    const token = ownerToken || getOwnerToken(quiz.id) || quiz.ownerToken || null;
    if (quiz.id !== "demo-open" && !token) return;
    const target = leaderboard.find((a) => a.id === gradingId);
    if (!target) return;
    const updated = updateAttemptScores(target, gradingScores);
    fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...updated, ownerToken: token }),
    }).catch(() => {});
    setLeaderboard((prev) =>
      prev
        .map((a) => (a.id === updated.id ? updated : a))
        .sort((a, b) => b.score - a.score)
    );
    setGradeSavedNotice(true);
    confetti({ particleCount: 80, spread: 65, origin: { y: 0.6 } });
    window.setTimeout(() => setGradeSavedNotice(false), 2200);
  };

  const advance = (nextAnswers: AnswerRecord[], finalScore: number, finalBestStreak: number) => {
    if (!quiz) return;
    if (currentIdx + 1 >= quiz.questions.length) {
      const correctCount = nextAnswers.filter((a) => a.isCorrect).length;
      const attempt: Attempt = {
        id: `att_${Date.now()}`,
        quizId: quiz.id,
        playerName: playerName.trim() || "Guest",
        playerAvatar,
        score: finalScore,
        correctCount,
        totalQuestions: quiz.questions.length,
        bestStreak: finalBestStreak,
        chosenIndices: nextAnswers.map((a) => a.chosenIndex),
        createdAt: Date.now(),
      };
      saveAttempt(attempt);
      markQuizPlayed(quiz.id, attempt.id);
      setExistingAttempt(attempt);
      fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attempt),
      }).catch(() => {});
      setLeaderboard((prev) =>
        [...prev.filter((a) => a.id !== attempt.id), attempt].sort(
          (a, b) => b.score - a.score
        )
      );
      setPhase("result");
      if (correctCount / quiz.questions.length >= 0.65) {
        confetti({ particleCount: 120, spread: 85, origin: { y: 0.55 } });
      }
      return;
    }
    setCurrentIdx((prev) => prev + 1);
    setSelectedOption(null);
    setTimedOut(false);
    setTimeLeft(getTimeLimit(quiz.mode));
  };

  const handleTimeout = () => {
    if (!currentQuestion || answered) return;
    setTimedOut(true);
    setStreak(0);
    const rec: AnswerRecord = {
      questionId: currentQuestion.id,
      chosenIndex: null,
      correctIndex: currentQuestion.correctIndex,
      isCorrect: false,
      earned: 0,
    };
    const nextAnswers = [...answers, rec];
    setAnswers(nextAnswers);
    window.setTimeout(() => advance(nextAnswers, score, bestStreak), 950);
  };

  const handleAnswer = (optionIndex: number) => {
    if (!currentQuestion || answered) return;
    setSelectedOption(optionIndex);
    const isCorrect = optionIndex === currentQuestion.correctIndex;
    const newStreak = isCorrect ? streak + 1 : 0;
    const newBest = Math.max(bestStreak, newStreak);
    const multiplier = Math.min(3, Math.max(1, newStreak));
    const speedBonus = Math.round((timeLeft / timeLimit) * 80);
    const earned = isCorrect ? (100 + speedBonus) * multiplier : 0;
    const newScore = score + earned;

    setStreak(newStreak);
    setBestStreak(newBest);
    setScore(newScore);

    if (isCorrect) {
      confetti({
        particleCount: newStreak >= 2 ? 55 : 28,
        spread: 55,
        origin: { y: 0.68 },
      });
    }

    const rec: AnswerRecord = {
      questionId: currentQuestion.id,
      chosenIndex: optionIndex,
      correctIndex: currentQuestion.correctIndex,
      isCorrect,
      earned,
    };
    const nextAnswers = [...answers, rec];
    setAnswers(nextAnswers);
    window.setTimeout(() => advance(nextAnswers, newScore, newBest), 950);
  };

  const correctCount = useMemo(
    () => answers.filter((a) => a.isCorrect).length,
    [answers]
  );

  if (!loaded) {
    return <div className="py-20 text-center text-white/60">...</div>;
  }

  if (!quiz) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-white/15 bg-white/[0.06] p-8 text-center backdrop-blur-xl">
        <div className="text-4xl">🤔</div>
        <h1 className="mt-3 text-xl font-black">{t.quizNotFound}</h1>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-extrabold text-slate-950"
        >
          {t.goHome}
        </Link>
      </div>
    );
  }

  const theme = THEMES[quiz.theme];
  const progressPct = Math.max(0, (timeLeft / timeLimit) * 100);
  const multiplier = Math.min(3, Math.max(1, streak));

  return (
    <div className="mx-auto max-w-2xl">
      {/* JOIN SCREEN */}
      {phase === "join" && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 rounded-3xl border border-white/15 bg-white/[0.06] p-6 text-center backdrop-blur-xl sm:p-8"
        >
          <div
            className={`mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br ${theme.gradient} text-5xl shadow-2xl`}
          >
            {quiz.creatorAvatar}
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              {quiz.creatorName}{" "}
              <span className="block text-xl font-bold text-white/75 sm:text-2xl">
                {t.challengeFrom}
              </span>
            </h1>
            <div className="mt-3 inline-flex items-center gap-3 text-xs font-bold text-white/75">
              <span className="rounded-full bg-white/10 px-3 py-1">
                {quiz.questions.length} {t.questionsCount}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
                <Timer className="h-3.5 w-3.5" />
                {quiz.mode === "open" ? t.openMeta : `${timeLimit}s`}
              </span>
            </div>
          </div>

          <div className="space-y-4 text-start">
            <input
              type="text"
              value={playerName}
              onChange={(e) => {
                setPlayerName(e.target.value);
                if (nameError) setNameError(null);
              }}
              placeholder={t.enterYourName}
              maxLength={24}
              className="w-full rounded-2xl border border-white/15 bg-black/30 px-4 py-3.5 text-center text-base font-bold text-white placeholder-white/40 outline-none focus:border-fuchsia-400"
            />
            {nameError && (
              <p className="text-center text-xs font-bold text-rose-300">
                {nameError}
              </p>
            )}
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
              {AVATARS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setPlayerAvatar(em)}
                  className={`flex h-10 items-center justify-center rounded-xl border text-xl transition ${
                    playerAvatar === em
                      ? "scale-110 border-fuchsia-400 bg-fuchsia-500/25"
                      : "border-white/10 bg-white/5 hover:bg-white/15"
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={!playerName.trim()}
            onClick={startGame}
            className={`flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r ${theme.gradient} py-4 text-base font-extrabold text-white shadow-xl transition hover:scale-[1.01] disabled:opacity-40`}
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{t.startGame}</span>
          </button>

          {isOwner && (
            <button
              type="button"
              onClick={openOwnerPanel}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 py-3 text-sm font-bold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>
                {quiz.mode === "open" ? t.ownerPanelBtn : t.answerReview} (
                {leaderboard.length})
              </span>
            </button>
          )}
        </motion.div>
      )}

      {/* ALREADY PLAYED LOCK SCREEN */}
      {phase === "already" && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="rounded-3xl border border-emerald-400/35 bg-white/[0.06] p-6 text-center backdrop-blur-xl sm:p-8">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-3xl">
              ✅
            </div>
            <h2 className="text-2xl font-black text-white sm:text-3xl">
              {t.alreadyPlayedTitle}
            </h2>
            <p className="mt-2 text-sm text-white/75">{t.alreadyPlayedDesc}</p>

            {existingAttempt && (
              <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-black/30 px-5 py-3 text-sm">
                <span className="text-2xl">{existingAttempt.playerAvatar}</span>
                <span className="font-bold text-white">
                  {existingAttempt.playerName}
                </span>
                {quiz.mode === "open" && existingAttempt.status === "pending" ? (
                  <span className="rounded-full bg-amber-500/25 px-3 py-1 text-xs font-black text-amber-200">
                    {t.pendingBadge}
                  </span>
                ) : quiz.mode === "open" ? (
                  <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-black text-cyan-200">
                    {existingAttempt.score} / {quiz.questions.length * 10}
                  </span>
                ) : (
                  <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-black text-cyan-200">
                    {existingAttempt.score} {t.pointsLabel}
                  </span>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/create"
                className={`flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r ${theme.gradient} py-3.5 text-sm font-extrabold text-white`}
              >
                <Sparkles className="h-4 w-4" />
                <span>{t.challengeBack}</span>
              </Link>
              {isOwner && (
                <button
                  type="button"
                  onClick={openOwnerPanel}
                  className="flex items-center justify-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-5 py-3.5 text-sm font-bold text-cyan-200"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>
                    {quiz.mode === "open" ? t.ownerPanelBtn : t.answerReview}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Personal per-question breakdown for Open-Ended graded attempts */}
          {quiz.mode === "open" &&
            existingAttempt &&
            existingAttempt.status === "graded" &&
            existingAttempt.openAnswers && (
              <div className="rounded-3xl border border-cyan-400/30 bg-white/[0.06] p-6 backdrop-blur-xl">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h3 className="text-lg font-black text-white">
                    {t.answerReview}
                  </h3>
                  <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-black text-cyan-200">
                    {existingAttempt.score} / {quiz.questions.length * 10}
                  </span>
                </div>
                <div className="space-y-3">
                  {quiz.questions.map((q, idx) => {
                    const qScore = existingAttempt.ownerScores?.[idx] ?? 0;
                    const pillClass =
                      qScore >= 8
                        ? "bg-emerald-500/25 text-emerald-200"
                        : qScore >= 5
                          ? "bg-cyan-500/25 text-cyan-200"
                          : "bg-rose-500/25 text-rose-200";
                    return (
                      <div
                        key={q.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white/60">
                            {t.questionOf} {idx + 1} · {resolveQuestionEmoji(q)}{" "}
                            {resolveQuestionText(q, locale)}
                          </div>
                          <div className="mt-1 font-semibold text-white">
                            “{existingAttempt.openAnswers?.[idx] ?? "—"}”
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-black ${pillClass}`}
                        >
                          {qScore}/10
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          <ViralUnlockBar attempts={leaderboard} target={6} />

          <div className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-black text-white">
              <Trophy className="h-5 w-5 text-amber-400" />
              <span>{t.leaderboard}</span>
            </h3>
            <div className="space-y-2">
              {Array.from({ length: Math.max(6, Math.min(8, leaderboard.length)) }).map(
                (_, idx) => {
                  const entry = leaderboard[idx];
                  const medal =
                    idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1;
                  if (!entry) {
                    return (
                      <div
                        key={`lk-empty-${idx}`}
                        className="flex items-center justify-between rounded-2xl border border-dashed border-white/10 bg-black/15 px-4 py-3 text-white/40"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-center text-sm font-black">
                            {medal}
                          </span>
                          <Lock className="h-4 w-4" />
                          <span className="text-xs font-semibold">
                            {t.emptySlotLabel}
                          </span>
                        </div>
                        <span className="text-xs font-bold">—</span>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/25 px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center text-sm font-black text-white/60">
                          {medal}
                        </span>
                        <span className="text-xl">{entry.playerAvatar}</span>
                        <span className="font-bold text-white">
                          {entry.playerName}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        {quiz.mode === "open" ? (
                          entry.status === "pending" ? (
                            <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-black text-amber-200">
                              {t.pendingBadge}
                            </span>
                          ) : (
                            <span className="font-black text-cyan-300">
                              {entry.score}/{entry.totalQuestions * 10}
                            </span>
                          )
                        ) : (
                          <>
                            <span className="text-xs font-semibold text-white/60">
                              {entry.correctCount}/{entry.totalQuestions}
                            </span>
                            <span className="font-black text-cyan-300">
                              {entry.score}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* PLAYING SCREEN (OPEN-ENDED) */}
      {phase === "playing" && quiz.mode === "open" && currentQuestion && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <div className="text-sm font-bold text-white/85">
              {t.questionOf} {currentIdx + 1}/{quiz.questions.length}
            </div>
            <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-bold text-cyan-200">
              {t.openMeta}
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full bg-gradient-to-r ${theme.gradient} transition-all duration-300`}
              style={{
                width: `${((currentIdx + 1) / quiz.questions.length) * 100}%`,
              }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2 }}
              className="space-y-5 rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl sm:p-8"
            >
              <div className="text-center">
                <div className="mb-3 text-5xl">
                  {resolveQuestionEmoji(currentQuestion)}
                </div>
                <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {resolveQuestionText(currentQuestion, locale)}
                </h2>
              </div>

              <textarea
                rows={4}
                value={openDrafts[currentIdx] ?? ""}
                onChange={(e) => {
                  const copy = [...openDrafts];
                  copy[currentIdx] = e.target.value;
                  setOpenDrafts(copy);
                }}
                placeholder={t.openAnswerPlaceholder}
                className="w-full resize-none rounded-2xl border border-white/15 bg-black/30 p-4 text-base font-medium text-white placeholder-white/40 outline-none transition focus:border-cyan-400"
              />

              <button
                type="button"
                disabled={!(openDrafts[currentIdx] ?? "").trim()}
                onClick={handleOpenNext}
                className={`flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r ${theme.gradient} py-3.5 text-base font-extrabold text-white shadow-xl transition hover:opacity-95 disabled:opacity-40`}
              >
                <Send className="h-4 w-4" />
                <span>
                  {currentIdx + 1 >= quiz.questions.length
                    ? t.openSubmitBtn
                    : t.openNextBtn}
                </span>
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* OPEN-ENDED SUBMITTED SCREEN */}
      {phase === "submitted" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          <div className="space-y-6 rounded-3xl border border-white/15 bg-white/[0.06] p-8 text-center backdrop-blur-xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-4xl shadow-xl">
              💌
            </div>
            <div>
              <h2 className="text-2xl font-black text-white sm:text-3xl">
                {t.openSubmittedTitle}
              </h2>
              <p className="mt-2 text-sm text-white/75">{t.openSubmittedDesc}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              {isOwner && (
                <button
                  type="button"
                  onClick={openOwnerPanel}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-cyan-500 py-3.5 text-sm font-extrabold text-slate-950 transition hover:bg-cyan-400"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>{t.ownerPanelBtn}</span>
                </button>
              )}
              <Link
                href="/create?mode=open"
                className={`flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r ${theme.gradient} py-3.5 text-sm font-extrabold text-white`}
              >
                <Sparkles className="h-4 w-4" />
                <span>{t.challengeBack}</span>
              </Link>
            </div>
          </div>

          <ViralUnlockBar attempts={leaderboard} target={6} />

          <div className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-black text-white">
              <Trophy className="h-5 w-5 text-amber-400" />
              <span>{t.leaderboard}</span>
            </h3>
            <div className="space-y-2">
              {Array.from({ length: Math.max(6, Math.min(8, leaderboard.length)) }).map(
                (_, idx) => {
                  const entry = leaderboard[idx];
                  const medal =
                    idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1;
                  if (!entry) {
                    return (
                      <div
                        key={`sub-empty-${idx}`}
                        className="flex items-center justify-between rounded-2xl border border-dashed border-white/10 bg-black/15 px-4 py-3 text-white/40"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-center text-sm font-black">
                            {medal}
                          </span>
                          <Lock className="h-4 w-4" />
                          <span className="text-xs font-semibold">
                            {t.emptySlotLabel}
                          </span>
                        </div>
                        <span className="text-xs font-bold">—</span>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/25 px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center text-sm font-black text-white/60">
                          {medal}
                        </span>
                        <span className="text-xl">{entry.playerAvatar}</span>
                        <span className="font-bold text-white">
                          {entry.playerName}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        {entry.status === "pending" ? (
                          <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-black text-amber-200">
                            {t.pendingBadge}
                          </span>
                        ) : (
                          <span className="font-black text-cyan-300">
                            {entry.score}/{entry.totalQuestions * 10}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* OWNER PANEL (0–10 grading for Open-Ended, selected option viewer for Classic/Versus) */}
      {phase === "owner" && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="rounded-3xl border border-cyan-400/35 bg-white/[0.06] p-6 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-white">
                  {quiz.mode === "open" ? t.ownerPanelTitle : t.answerReview}
                </h2>
                <p className="mt-1 text-sm text-white/70">
                  {quiz.mode === "open" ? t.ownerPanelDesc : t.participantsTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPhase("join")}
                className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                {t.back}
              </button>
            </div>

            {leaderboard.length === 0 ? (
              <p className="mt-6 text-sm text-white/60">{t.noSubmissionsYet}</p>
            ) : (
              <>
                <div className="mt-5 flex flex-wrap gap-2">
                  {leaderboard.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        setGradingId(entry.id);
                        setGradingScores(
                          entry.ownerScores &&
                            entry.ownerScores.length === quiz.questions.length
                            ? entry.ownerScores
                            : quiz.questions.map(() => 5)
                        );
                        setGradeSavedNotice(false);
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition ${
                        gradingId === entry.id
                          ? "border-cyan-400 bg-cyan-500/20 text-white"
                          : "border-white/10 bg-white/5 text-white/75 hover:bg-white/10"
                      }`}
                    >
                      <span>{entry.playerAvatar}</span>
                      <span>{entry.playerName}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                          quiz.mode !== "open" || entry.status === "graded"
                            ? "bg-emerald-500/25 text-emerald-300"
                            : "bg-amber-500/25 text-amber-200"
                        }`}
                      >
                        {quiz.mode === "open"
                          ? entry.status === "graded"
                            ? `${entry.score}/${quiz.questions.length * 10}`
                            : t.pendingBadge
                          : `${entry.correctCount}/${entry.totalQuestions} • ${entry.score}`}
                      </span>
                    </button>
                  ))}
                </div>

                {(() => {
                  const active = leaderboard.find((a) => a.id === gradingId);
                  if (!active) return null;

                  // Read-only owner answer view for Classic / Versus
                  if (quiz.mode !== "open") {
                    return (
                      <div className="mt-6 space-y-3">
                        {quiz.questions.map((q, idx) => {
                          const opts = resolveQuestionOptions(q, locale);
                          const chosenIdx = active.chosenIndices?.[idx];
                          const hasChoice =
                            typeof chosenIdx === "number" &&
                            chosenIdx >= 0 &&
                            chosenIdx < opts.length;
                          const isCorrect =
                            hasChoice && chosenIdx === q.correctIndex;
                          return (
                            <div
                              key={q.id}
                              className={`rounded-2xl border p-4 ${
                                isCorrect
                                  ? "border-emerald-400/35 bg-emerald-500/[0.07]"
                                  : "border-rose-400/35 bg-rose-500/[0.07]"
                              }`}
                            >
                              <div className="text-xs font-bold text-white/65">
                                {t.questionOf} {idx + 1} · {resolveQuestionEmoji(q)}{" "}
                                {resolveQuestionText(q, locale)}
                              </div>
                              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                                <span
                                  className={`font-bold ${
                                    isCorrect ? "text-emerald-200" : "text-rose-200"
                                  }`}
                                >
                                  {hasChoice
                                    ? `${isCorrect ? "✓" : "✕"} ${opts[chosenIdx]}`
                                    : `⏰ ${t.timeUp}`}
                                </span>
                                {!isCorrect && (
                                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
                                    ✓ {opts[q.correctIndex]}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }

                  const total = gradingScores.reduce((sum, n) => sum + n, 0);
                  return (
                    <div className="mt-6 space-y-4">
                      {quiz.questions.map((q, idx) => (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-white/10 bg-black/25 p-4"
                        >
                          <div className="text-xs font-bold text-white/60">
                            {t.questionOf} {idx + 1} · {resolveQuestionEmoji(q)}{" "}
                            {resolveQuestionText(q, locale)}
                          </div>
                          <div className="mt-2 text-base font-semibold text-white">
                            “{active.openAnswers?.[idx] ?? "—"}”
                          </div>
                          <div className="mt-3 flex items-center gap-3">
                            <input
                              type="range"
                              min={0}
                              max={10}
                              step={1}
                              value={gradingScores[idx] ?? 0}
                              onChange={(e) => {
                                const copy = [...gradingScores];
                                copy[idx] = Number(e.target.value);
                                setGradingScores(copy);
                              }}
                              className="h-2 flex-1 cursor-pointer accent-cyan-400"
                            />
                            <span className="w-16 rounded-full bg-cyan-500/20 py-1 text-center text-sm font-black text-cyan-200">
                              {gradingScores[idx] ?? 0}/10
                            </span>
                          </div>
                        </div>
                      ))}

                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.08] p-4">
                        <div className="text-lg font-black text-white">
                          {t.totalOutOf}:{" "}
                          <span className="text-cyan-300">
                            {total} / {quiz.questions.length * 10}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleSaveGrade}
                          className="rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-2.5 text-sm font-extrabold text-slate-950 transition hover:opacity-95"
                        >
                          {gradeSavedNotice ? `✓ ${t.gradeSaved}` : t.saveGradeBtn}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        </motion.div>
      )}

      {/* PLAYING SCREEN (CLASSIC / VERSUS) */}
      {phase === "playing" && quiz.mode !== "open" && currentQuestion && (
        <div className="space-y-5">
          {/* HUD */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
            <div className="text-sm font-bold text-white/85">
              {t.questionOf} {currentIdx + 1}/{quiz.questions.length}
            </div>
            <div className="flex items-center gap-3">
              {streak >= 2 && (
                <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-orange-500/25 px-3 py-1 text-xs font-black text-orange-300">
                  <Flame className="h-3.5 w-3.5" />x{multiplier} {t.comboLabel}
                </span>
              )}
              <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-black text-cyan-200">
                {score} {t.pointsLabel}
              </span>
            </div>
          </div>

          {/* Timer bar */}
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full transition-all duration-100 ${
                progressPct > 40
                  ? `bg-gradient-to-r ${theme.gradient}`
                  : "bg-rose-500"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl sm:p-8"
            >
              <div className="mb-6 text-center">
                <div className="mb-3 text-5xl">
                  {resolveQuestionEmoji(currentQuestion)}
                </div>
                <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {resolveQuestionText(currentQuestion, locale)}
                </h2>
              </div>

              <div
                className={`grid gap-3 ${
                  quiz.mode === "versus" ? "grid-cols-1 sm:grid-cols-2" : "sm:grid-cols-2"
                }`}
              >
                {resolveQuestionOptions(currentQuestion, locale).map((opt, idx) => {
                  const isCorrectOpt = idx === currentQuestion.correctIndex;
                  const isChosen = selectedOption === idx;
                  let btnStyle =
                    "border-white/15 bg-black/25 text-white hover:border-white/40 hover:bg-white/10";
                  if (answered) {
                    if (isCorrectOpt) {
                      btnStyle =
                        "border-emerald-400 bg-emerald-500/30 text-white scale-[1.02]";
                    } else if (isChosen && !isCorrectOpt) {
                      btnStyle =
                        "border-rose-400 bg-rose-500/30 text-white";
                    } else {
                      btnStyle = "border-white/5 bg-black/15 text-white/40";
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswer(idx)}
                      className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-start text-base font-bold transition ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {answered && isCorrectOpt && (
                        <Check className="h-5 w-5 shrink-0 text-emerald-300" />
                      )}
                      {answered && isChosen && !isCorrectOpt && (
                        <X className="h-5 w-5 shrink-0 text-rose-300" />
                      )}
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="mt-5 text-center text-sm font-extrabold">
                  {timedOut ? (
                    <span className="text-rose-300">⏰ {t.timeUp}</span>
                  ) : selectedOption === currentQuestion.correctIndex ? (
                    <span className="text-emerald-300">🎉 {t.correctFeedback}</span>
                  ) : (
                    <span className="text-rose-300">😅 {t.wrongFeedback}</span>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* RESULT SCREEN */}
      {phase === "result" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-8"
        >
          <div className="relative">
            <div
              className={
                scoreUnlocked
                  ? "transition-all duration-500"
                  : "pointer-events-none select-none blur-md brightness-75 transition-all duration-500"
              }
            >
              <ScoreCard
                quiz={quiz}
                playerName={playerName.trim() || "Guest"}
                playerAvatar={playerAvatar}
                score={score}
                correctCount={correctCount}
                totalQuestions={quiz.questions.length}
                bestStreak={bestStreak}
                badgeKey={getBadgeKey(correctCount, quiz.questions.length)}
              />
            </div>

            {!scoreUnlocked && (
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-[#0b0d1f]/65 p-6 text-center backdrop-blur-sm">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-3xl">
                  🔒
                </div>
                <h3 className="text-2xl font-black text-white">
                  {t.shareGateTitle}
                </h3>
                <p className="mt-2 max-w-xs text-sm text-white/80">
                  {t.shareGateDesc}
                </p>
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    `${quiz.creatorName}: ${t.tplGroupText}\n${typeof window !== "undefined" ? `${window.location.origin}/play/${quiz.id}` : ""}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setScoreUnlocked(true);
                    confetti({ particleCount: 110, spread: 80, origin: { y: 0.55 } });
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-emerald-500/30 transition hover:scale-105 hover:bg-emerald-400"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>{t.shareGateBtn}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setScoreUnlocked(true)}
                  className="mt-3 text-xs font-semibold text-white/55 underline-offset-4 transition hover:text-white/85 hover:underline"
                >
                  {t.shareGateSkip}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/create"
              className={`flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r ${theme.gradient} py-3.5 text-sm font-extrabold text-white shadow-xl transition hover:opacity-95`}
            >
              <Sparkles className="h-4 w-4" />
              <span>{t.challengeBack}</span>
            </Link>
            {isDemoQuiz(quiz.id) && (
              <button
                type="button"
                onClick={startGame}
                className="flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.playAgain}</span>
              </button>
            )}
          </div>

          {/* Ad slot between score/CTAs and leaderboard (hidden until AdSense is configured) */}
          <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULT} format="auto" />

          {/* 6-Friend Viral Unlock Bar */}
          {/* Personal per-question breakdown for Open-Ended graded attempts */}
          {quiz.mode === "open" &&
            existingAttempt &&
            existingAttempt.status === "graded" &&
            existingAttempt.openAnswers && (
              <div className="rounded-3xl border border-cyan-400/30 bg-white/[0.06] p-6 backdrop-blur-xl">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h3 className="text-lg font-black text-white">
                    {t.answerReview}
                  </h3>
                  <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-black text-cyan-200">
                    {existingAttempt.score} / {quiz.questions.length * 10}
                  </span>
                </div>
                <div className="space-y-3">
                  {quiz.questions.map((q, idx) => {
                    const qScore = existingAttempt.ownerScores?.[idx] ?? 0;
                    const pillClass =
                      qScore >= 8
                        ? "bg-emerald-500/25 text-emerald-200"
                        : qScore >= 5
                          ? "bg-cyan-500/25 text-cyan-200"
                          : "bg-rose-500/25 text-rose-200";
                    return (
                      <div
                        key={q.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white/60">
                            {t.questionOf} {idx + 1} · {resolveQuestionEmoji(q)}{" "}
                            {resolveQuestionText(q, locale)}
                          </div>
                          <div className="mt-1 font-semibold text-white">
                            “{existingAttempt.openAnswers?.[idx] ?? "—"}”
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-black ${pillClass}`}
                        >
                          {qScore}/10
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          <ViralUnlockBar attempts={leaderboard} target={6} />

          {/* 6-Slot Leaderboard */}
          <div className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-black text-white">
              <Trophy className="h-5 w-5 text-amber-400" />
              <span>{t.leaderboard}</span>
            </h3>
            <div className="space-y-2">
              {Array.from({ length: Math.max(6, Math.min(8, leaderboard.length)) }).map(
                (_, idx) => {
                  const entry = leaderboard[idx];
                  const medal =
                    idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1;
                  if (!entry) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="flex items-center justify-between rounded-2xl border border-dashed border-white/10 bg-black/15 px-4 py-3 text-white/40"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-center text-sm font-black">
                            {medal}
                          </span>
                          <Lock className="h-4 w-4" />
                          <span className="text-xs font-semibold">
                            {t.emptySlotLabel}
                          </span>
                        </div>
                        <span className="text-xs font-bold">—</span>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/25 px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center text-sm font-black text-white/60">
                          {medal}
                        </span>
                        <span className="text-xl">{entry.playerAvatar}</span>
                        <span className="font-bold text-white">
                          {entry.playerName}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        {quiz.mode === "open" ? (
                          entry.status === "pending" ? (
                            <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-black text-amber-200">
                              {t.pendingBadge}
                            </span>
                          ) : (
                            <span className="font-black text-cyan-300">
                              {entry.score}/{entry.totalQuestions * 10}
                            </span>
                          )
                        ) : (
                          <>
                            <span className="text-xs font-semibold text-white/60">
                              {entry.correctCount}/{entry.totalQuestions}
                            </span>
                            <span className="font-black text-cyan-300">
                              {entry.score}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* Answer review */}
          <div className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl">
            <h3 className="mb-4 text-lg font-black text-white">
              {t.answerReview}
            </h3>
            <div className="space-y-2.5">
              {quiz.questions.map((q, idx) => {
                const rec = answers[idx];
                const opts = resolveQuestionOptions(q, locale);
                return (
                  <div
                    key={q.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {resolveQuestionEmoji(q)}{" "}
                        {resolveQuestionText(q, locale)}
                      </div>
                      <div className="mt-1 text-xs text-emerald-300">
                        ✓ {opts[q.correctIndex]}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-black ${
                        rec?.isCorrect
                          ? "bg-emerald-500/25 text-emerald-300"
                          : "bg-rose-500/25 text-rose-300"
                      }`}
                    >
                      {rec?.isCorrect ? `+${rec.earned}` : "0"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-white/60">...</div>}>
      <PlayQuizContent />
    </Suspense>
  );
}
