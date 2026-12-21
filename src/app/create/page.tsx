"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Check,
  Copy,
  MessageCircle,
  Play,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Shuffle,
} from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { ViralUnlockBar } from "@/components/ViralUnlockBar";
import { PRESET_QUESTIONS, type GameMode } from "@/data/presets";
import {
  AVATARS,
  THEMES,
  generateOwnerToken,
  generateQuizId,
  saveOwnerToken,
  saveQuiz,
  type Quiz,
  type QuizQuestion,
  type ThemeId,
} from "@/lib/quiz-store";

function CreateQuizContent() {
  const { locale, t } = useLocale();
  const searchParams = useSearchParams();
  const rawMode = searchParams.get("mode");
  const initialMode: GameMode =
    rawMode === "versus" ? "versus" : rawMode === "open" ? "open" : "classic";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [theme, setTheme] = useState<ThemeId>("neon");
  const [mode, setMode] = useState<GameMode>(initialMode);

  // Selected preset IDs mapped to chosen correct answer index
  const [selectedPresets, setSelectedPresets] = useState<Record<string, number>>({});
  const [customQuestions, setCustomQuestions] = useState<QuizQuestion[]>([]);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customText, setCustomText] = useState("");
  const [customOptions, setCustomOptions] = useState(["", "", "", ""]);
  const [customCorrect, setCustomCorrect] = useState(0);

  const [createdQuiz, setCreatedQuiz] = useState<Quiz | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [msgCopied, setMsgCopied] = useState(false);
  const [tplKey, setTplKey] = useState<"group" | "bestie" | "open" | "story">("group");

  const presetsForMode = useMemo(
    () => PRESET_QUESTIONS.filter((p) => p.mode === mode),
    [mode]
  );

  useEffect(() => {
    setCustomOptions(mode === "versus" ? ["", ""] : mode === "open" ? [] : ["", "", "", ""]);
    setCustomCorrect(0);
    setSelectedPresets({});
  }, [mode]);

  const totalSelected =
    Object.keys(selectedPresets).length + customQuestions.length;

  const togglePresetAnswer = (presetId: string, optionIdx: number) => {
    setSelectedPresets((prev) => ({
      ...prev,
      [presetId]: optionIdx,
    }));
  };

  const removePreset = (presetId: string) => {
    setSelectedPresets((prev) => {
      const next = { ...prev };
      delete next[presetId];
      return next;
    });
  };

  const handlePickRandom = () => {
    const pool = [...presetsForMode];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, Math.min(10, pool.length));
    const nextMap: Record<string, number> = {};
    for (const q of chosen) {
      nextMap[q.id] = mode === "open" ? 0 : 0;
    }
    setSelectedPresets(nextMap);
  };

  const handleAddCustom = () => {
    const trimmed = customText.trim();
    if (!trimmed) return;
    if (mode === "open") {
      const q: QuizQuestion = {
        id: `custom_${Date.now()}`,
        text: trimmed,
        options: [],
        emoji: "✍️",
        correctIndex: 0,
      };
      setCustomQuestions((prev) => [...prev, q]);
      setCustomText("");
      setShowCustomForm(false);
      return;
    }
    const cleaned = customOptions.map((o) => o.trim()).filter(Boolean);
    if (cleaned.length < 2) return;
    const q: QuizQuestion = {
      id: `custom_${Date.now()}`,
      text: trimmed,
      options: cleaned,
      emoji: "💬",
      correctIndex: Math.min(customCorrect, cleaned.length - 1),
    };
    setCustomQuestions((prev) => [...prev, q]);
    setCustomText("");
    setCustomOptions(mode === "versus" ? ["", ""] : ["", "", "", ""]);
    setCustomCorrect(0);
    setShowCustomForm(false);
  };

  const handleGenerate = async () => {
    if (totalSelected < 3) return;
    const questions: QuizQuestion[] = [
      ...Object.entries(selectedPresets).map(([presetId, correctIndex]) => ({
        id: `p_${presetId}`,
        presetId,
        correctIndex,
      })),
      ...customQuestions,
    ];
    const quizId = generateQuizId();
    const ownerToken = generateOwnerToken();
    const quiz: Quiz = {
      id: quizId,
      creatorName: name.trim() || "Player",
      creatorAvatar: avatar,
      mode,
      theme,
      questions,
      ownerToken,
      createdAt: Date.now(),
    };
    saveOwnerToken(quiz.id, ownerToken);
    saveQuiz(quiz);
    try {
      await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quiz),
      });
    } catch {
      // keep local copy if offline
    }
    setCreatedQuiz(quiz);
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    setShareUrl(`${origin}/play/${quiz.id}`);
    setStep(3);
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const inviteTemplates = useMemo(
    () => ({
      group: { label: t.tplGroupLabel, text: t.tplGroupText },
      bestie: { label: t.tplBestieLabel, text: t.tplBestieText },
      open: { label: t.tplOpenLabel, text: t.tplOpenText },
      story: { label: t.tplStoryLabel, text: t.tplStoryText },
    }),
    [t]
  );

  const activeInviteMessage = `${name.trim() || "Player"}: ${inviteTemplates[tplKey].text}\n${shareUrl}`;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(activeInviteMessage);
      setMsgCopied(true);
      setTimeout(() => setMsgCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    activeInviteMessage
  )}`;

  const activeTheme = THEMES[theme];

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header + Steps */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
          {t.createHeader}
        </h1>
        <div className="mt-5 flex items-center justify-center gap-2 text-xs font-bold sm:gap-3 sm:text-sm">
          {[
            { num: 1, label: t.stepProfile },
            { num: 2, label: t.stepQuestions },
            { num: 3, label: t.stepShare },
          ].map((s) => (
            <div
              key={s.num}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 transition ${
                step === s.num
                  ? "border-fuchsia-400/60 bg-fuchsia-500/20 text-white"
                  : step > s.num
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                    : "border-white/10 bg-white/5 text-white/50"
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 text-[11px]">
                {step > s.num ? "✓" : s.num}
              </span>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* STEP 1: Profile & Mode */}
      {step === 1 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl sm:p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-bold text-white/90">
              {t.yourName}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              maxLength={24}
              className="w-full rounded-2xl border border-white/15 bg-black/30 px-4 py-3 text-base font-semibold text-white placeholder-white/35 outline-none transition focus:border-fuchsia-400"
            />
          </div>

          <div>
            <div className="mb-2 text-sm font-bold text-white/90">
              {t.pickAvatar}
            </div>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
              {AVATARS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setAvatar(em)}
                  className={`flex h-11 items-center justify-center rounded-xl border text-2xl transition ${
                    avatar === em
                      ? "scale-110 border-fuchsia-400 bg-fuchsia-500/25 shadow-lg"
                      : "border-white/10 bg-white/5 hover:bg-white/15"
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-sm font-bold text-white/90">
              {t.pickMode}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setMode("classic")}
                className={`rounded-2xl border p-4 text-start transition ${
                  mode === "classic"
                    ? "border-fuchsia-400 bg-fuchsia-500/20"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <div className="text-xl">🏆</div>
                <div className="mt-1 font-extrabold text-white">
                  {t.classicTitle}
                </div>
                <div className="text-xs text-white/65">{t.classicMeta}</div>
              </button>
              <button
                type="button"
                onClick={() => setMode("versus")}
                className={`rounded-2xl border p-4 text-start transition ${
                  mode === "versus"
                    ? "border-orange-400 bg-orange-500/20"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <div className="text-xl">⚡</div>
                <div className="mt-1 font-extrabold text-white">
                  {t.versusTitle}
                </div>
                <div className="text-xs text-white/65">{t.versusMeta}</div>
              </button>
              <button
                type="button"
                onClick={() => setMode("open")}
                className={`rounded-2xl border p-4 text-start transition ${
                  mode === "open"
                    ? "border-cyan-400 bg-cyan-500/20"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <div className="text-xl">✍️</div>
                <div className="mt-1 font-extrabold text-white">
                  {t.openTitle}
                </div>
                <div className="text-xs text-white/65">{t.openMeta}</div>
              </button>
            </div>
          </div>

          <div>
            <div className="mb-2 text-sm font-bold text-white/90">
              {t.pickTheme}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {Object.values(THEMES).map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setTheme(th.id)}
                  className={`flex items-center gap-2 rounded-2xl border p-2.5 transition ${
                    theme === th.id
                      ? "border-white bg-white/15"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span
                    className={`h-6 w-6 rounded-full bg-gradient-to-br ${th.gradient}`}
                  />
                  <span className="text-sm font-bold">{th.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={!name.trim()}
            onClick={() => setStep(2)}
            className={`flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r ${activeTheme.gradient} py-3.5 text-base font-extrabold text-white shadow-xl transition hover:opacity-95 disabled:opacity-40`}
          >
            <span>{t.next}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </motion.div>
      )}

      {/* STEP 2: Questions */}
      {step === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
            <span className="text-white/80">
              {mode === "open" ? t.openSelectHint : t.selectQuestionsHint}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePickRandom}
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-extrabold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>{locale === "tr" ? "Rastgele 10" : "Random 10"}</span>
              </button>
              <span className="rounded-full bg-fuchsia-500/25 px-3 py-1 text-xs font-bold text-fuchsia-200">
                {totalSelected} {t.selectedCount}
              </span>
            </div>
          </div>

          {presetsForMode.map((preset) => {
            const chosen = selectedPresets[preset.id];
            const isSelected = chosen !== undefined;
            if (mode === "open") {
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    isSelected
                      ? removePreset(preset.id)
                      : togglePresetAnswer(preset.id, 0)
                  }
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-start backdrop-blur-md transition ${
                    isSelected
                      ? "border-cyan-400/60 bg-cyan-500/15"
                      : "border-white/10 bg-white/[0.05] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{preset.emoji}</span>
                    <span className="font-bold text-white">
                      {preset.text[locale]}
                    </span>
                  </div>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-black ${
                      isSelected
                        ? "border-cyan-300 bg-cyan-400 text-slate-950"
                        : "border-white/20 text-white/40"
                    }`}
                  >
                    {isSelected ? "✓" : "+"}
                  </span>
                </button>
              );
            }
            return (
              <div
                key={preset.id}
                className={`rounded-3xl border p-5 backdrop-blur-md transition ${
                  isSelected
                    ? "border-emerald-400/50 bg-emerald-500/[0.08]"
                    : "border-white/10 bg-white/[0.05]"
                }`}
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{preset.emoji}</span>
                    <h3 className="font-bold text-white">
                      {preset.text[locale]}
                    </h3>
                  </div>
                  {isSelected && (
                    <button
                      type="button"
                      onClick={() => removePreset(preset.id)}
                      className="text-white/50 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div
                  className={`grid gap-2 ${
                    mode === "versus" ? "grid-cols-2" : "sm:grid-cols-2"
                  }`}
                >
                  {preset.options[locale].map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => togglePresetAnswer(preset.id, idx)}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-start text-sm font-semibold transition ${
                        chosen === idx
                          ? "border-emerald-400 bg-emerald-500/25 text-white"
                          : "border-white/10 bg-black/20 text-white/80 hover:border-white/30 hover:text-white"
                      }`}
                    >
                      <span>{opt}</span>
                      {chosen === idx && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-300" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Custom questions list */}
          {customQuestions.map((q) => (
            <div
              key={q.id}
              className="rounded-3xl border border-cyan-400/40 bg-cyan-500/[0.08] p-5"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-bold text-white">
                  {q.emoji} {q.text}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCustomQuestions((prev) =>
                      prev.filter((item) => item.id !== q.id)
                    )
                  }
                  className="text-white/50 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {q.options?.map((o, idx) => (
                  <span
                    key={idx}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      idx === q.correctIndex
                        ? "bg-emerald-500/30 text-emerald-200"
                        : "bg-white/10 text-white/70"
                    }`}
                  >
                    {idx === q.correctIndex ? "✓ " : ""}
                    {o}
                  </span>
                ))}
              </div>
            </div>
          ))}

          {/* Add custom question */}
          {!showCustomForm ? (
            <button
              type="button"
              onClick={() => setShowCustomForm(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/25 bg-white/[0.03] py-3.5 text-sm font-bold text-white/80 transition hover:border-cyan-400/60 hover:text-white"
            >
              <Plus className="h-4 w-4" />
              <span>{t.addCustom}</span>
            </button>
          ) : (
            <div className="space-y-3 rounded-3xl border border-cyan-400/40 bg-white/[0.06] p-5">
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder={t.customQuestionPlaceholder}
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-cyan-400"
              />
              {mode !== "open" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {customOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCustomCorrect(idx)}
                        title={t.correctTag}
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                          customCorrect === idx
                            ? "border-emerald-400 bg-emerald-500/30 text-emerald-200"
                            : "border-white/15 bg-white/5 text-white/50"
                        }`}
                      >
                        {customCorrect === idx ? "✓" : idx + 1}
                      </button>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const copy = [...customOptions];
                          copy[idx] = e.target.value;
                          setCustomOptions(copy);
                        }}
                        placeholder={`${t.customOptionPlaceholder} ${idx + 1}`}
                        className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                      />
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className="rounded-full px-4 py-2 text-xs font-bold text-white/70 hover:text-white"
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleAddCustom}
                  className="rounded-full bg-cyan-500 px-5 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-400"
                >
                  {t.saveCustom}
                </button>
              </div>
            </div>
          )}

          {/* Action bar */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white hover:bg-white/15"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.back}</span>
            </button>
            <button
              type="button"
              disabled={totalSelected < 3}
              onClick={handleGenerate}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r ${activeTheme.gradient} py-3 text-sm font-extrabold text-white shadow-xl transition hover:opacity-95 disabled:opacity-40 sm:text-base`}
            >
              <span>{t.generateLink}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: Share */}
      {step === 3 && createdQuiz && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6 rounded-3xl border border-white/15 bg-white/[0.06] p-6 text-center backdrop-blur-xl sm:p-8"
        >
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-4xl shadow-xl">
            {createdQuiz.creatorAvatar}
          </div>
          <div>
            <h2 className="text-2xl font-black text-white sm:text-3xl">
              {t.shareReadyTitle}
            </h2>
            <p className="mt-2 text-sm text-white/75">{t.shareReadySubtitle}</p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-black/35 p-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full truncate bg-transparent px-2 text-xs font-mono text-white/80 outline-none sm:text-sm"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-cyan-200"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? t.copied : t.copyLink}</span>
            </button>
          </div>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-4 text-start">
            <div className="text-xs font-extrabold uppercase tracking-wider text-white/60">
              {t.inviteTemplatesTitle}
            </div>
            <div className="flex flex-wrap gap-2">
              {(["group", "bestie", "open", "story"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTplKey(key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    tplKey === key
                      ? "bg-fuchsia-500 text-white"
                      : "bg-white/10 text-white/75 hover:bg-white/20"
                  }`}
                >
                  {inviteTemplates[key].label}
                </button>
              ))}
            </div>
            <p className="rounded-xl bg-black/30 p-3 text-xs leading-relaxed text-white/85">
              {inviteTemplates[tplKey].text}
            </p>
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-cyan-200"
            >
              {msgCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{msgCopied ? t.copied : t.copyMessage}</span>
            </button>
          </div>

          <ViralUnlockBar attempts={[]} target={6} />

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-500 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
            >
              <MessageCircle className="h-5 w-5" />
              <span>{t.shareWhatsapp}</span>
            </a>
            <Link
              href={`/play/${createdQuiz.id}`}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{t.previewQuiz}</span>
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-white/60">...</div>}>
      <CreateQuizContent />
    </Suspense>
  );
}
