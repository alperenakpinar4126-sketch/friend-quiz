"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Flame,
  Globe2,
  Image as ImageIcon,
  Play,
  Plus,
  Sparkles,
  Zap,
} from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { AdSlot } from "@/components/AdSlot";
import { HeroMiniQuiz } from "@/components/HeroMiniQuiz";
import { getSavedQuizzes, THEMES, type Quiz } from "@/lib/quiz-store";

export default function HomePage() {
  const { t } = useLocale();
  const [recentQuizzes, setRecentQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    setRecentQuizzes(getSavedQuizzes());
  }, []);

  return (
    <div className="flex flex-col gap-12 sm:gap-16">
      {/* Hero */}
      <section className="flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold text-cyan-200 backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
          <span>{t.tagline}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="max-w-3xl text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl"
        >
          {t.heroTitle}{" "}
          <span className="bg-gradient-to-r from-fuchsia-400 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
            {t.heroHighlight}
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg"
        >
          {t.heroSubtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
        >
          <Link
            href="/create"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 px-7 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-fuchsia-500/30 transition hover:scale-105 sm:text-base"
          >
            <Plus className="h-5 w-5 transition-transform group-hover:rotate-90" />
            <span>{t.createCta}</span>
          </Link>

          <Link
            href="/play/demo"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20 sm:text-base"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{t.demoCta}</span>
          </Link>
        </motion.div>

        {/* Feature pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-white/80 sm:text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5">
            <Flame className="h-4 w-4 text-orange-400" />
            {t.featureStreak}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5">
            <Globe2 className="h-4 w-4 text-cyan-300" />
            {t.featureLanguages}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5">
            <ImageIcon className="h-4 w-4 text-fuchsia-300" />
            {t.featureCard}
          </span>
        </div>

        {/* Live 1-tap mini quiz for instant engagement */}
        <HeroMiniQuiz />
      </section>

      {/* Game modes */}
      <section>
        <h2 className="mb-5 text-center text-xl font-extrabold tracking-tight text-white/95 sm:text-2xl">
          {t.modesTitle}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/create?mode=classic"
            className="group relative overflow-hidden rounded-3xl border border-fuchsia-400/30 bg-white/[0.06] p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-fuchsia-400/60 hover:bg-white/[0.1]"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-fuchsia-500/25 blur-2xl" />
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-violet-600 text-2xl shadow-lg">
                🏆
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-500/20 px-3 py-1 text-xs font-bold text-fuchsia-200">
                <Sparkles className="h-3.5 w-3.5" />
                {t.classicMeta}
              </span>
            </div>
            <h3 className="mt-4 text-xl font-black text-white">
              {t.classicTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              {t.classicDesc}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-fuchsia-300 group-hover:underline">
              <span>{t.createCta}</span> →
            </div>
          </Link>

          <Link
            href="/play/demo-versus"
            className="group relative overflow-hidden rounded-3xl border border-orange-400/30 bg-white/[0.06] p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-orange-400/60 hover:bg-white/[0.1]"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-orange-500/25 blur-2xl" />
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-2xl shadow-lg">
                ⚡
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/20 px-3 py-1 text-xs font-bold text-orange-200">
                <Zap className="h-3.5 w-3.5" />
                {t.versusMeta}
              </span>
            </div>
            <h3 className="mt-4 text-xl font-black text-white">
              {t.versusTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              {t.versusDesc}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-orange-300 group-hover:underline">
              <span>{t.demoCta}</span> →
            </div>
          </Link>

          <Link
            href="/play/demo-open"
            className="group relative overflow-hidden rounded-3xl border border-cyan-400/30 bg-white/[0.06] p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-white/[0.1] sm:col-span-2 lg:col-span-1"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-500/25 blur-2xl" />
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-500 text-2xl shadow-lg">
                ✍️
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-bold text-cyan-200">
                {t.openMeta}
              </span>
            </div>
            <h3 className="mt-4 text-xl font-black text-white">
              {t.openTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              {t.openDesc}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-cyan-300 group-hover:underline">
              <span>{t.demoCta}</span> →
            </div>
          </Link>
        </div>
      </section>

      {/* Non-intrusive home ad slot (hidden until AdSense is configured) */}
      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} format="horizontal" />

      {/* Recent quizzes */}
      {recentQuizzes.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight text-white/95">
              {t.recentTitle}
            </h2>
            <Link
              href="/dashboard"
              className="text-xs font-bold text-cyan-300 transition hover:text-cyan-200 hover:underline sm:text-sm"
            >
              {t.navMyQuizzes} →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recentQuizzes.map((quiz) => {
              const theme = THEMES[quiz.theme];
              return (
                <Link
                  key={quiz.id}
                  href={`/play/${quiz.id}`}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md transition hover:border-white/25 hover:bg-white/[0.1]"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${theme.gradient} text-2xl shadow-md`}
                    >
                      {quiz.creatorAvatar}
                    </div>
                    <div>
                      <div className="font-bold text-white">
                        {quiz.creatorName}
                      </div>
                      <div className="text-xs text-white/60">
                        {quiz.questions.length} {t.questionsCount}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
                    {t.playNow}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
