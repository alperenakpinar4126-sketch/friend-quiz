import { ImageResponse } from "next/og";
import { dbGetQuiz } from "@/lib/server-store";
import {
  DEMO_OPEN_QUIZ,
  DEMO_QUIZ,
  DEMO_VERSUS_QUIZ,
  type Quiz,
  type ThemeId,
} from "@/lib/quiz-store";

export const alt = "QuizPop Arkadaşlık Testi Daveti";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const THEME_GRADIENTS: Record<ThemeId, { bg: string; accent: string }> = {
  neon: {
    bg: "linear-gradient(135deg, #2e1065 0%, #4a044e 50%, #083344 100%)",
    accent: "linear-gradient(90deg, #e879f9, #a78bfa, #22d3ee)",
  },
  sunset: {
    bg: "linear-gradient(135deg, #431407 0%, #4c0519 50%, #451a03 100%)",
    accent: "linear-gradient(90deg, #fb923c, #fb7185, #fbbf24)",
  },
  mint: {
    bg: "linear-gradient(135deg, #022c22 0%, #042f2e 50%, #082f49 100%)",
    accent: "linear-gradient(90deg, #34d399, #2dd4bf, #38bdf8)",
  },
  berry: {
    bg: "linear-gradient(135deg, #1e1b4b 0%, #3b0764 50%, #500724 100%)",
    accent: "linear-gradient(90deg, #818cf8, #c084fc, #f472b6)",
  },
};

async function loadQuizForImage(id: string): Promise<Quiz | null> {
  if (id === "demo") return DEMO_QUIZ;
  if (id === "demo-versus") return DEMO_VERSUS_QUIZ;
  if (id === "demo-open") return DEMO_OPEN_QUIZ;
  try {
    return await dbGetQuiz(id);
  } catch {
    return null;
  }
}

export default async function QuizOpengraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quiz = await loadQuizForImage(id);

  const creator = quiz?.creatorName ?? "QuizPop";
  const count = quiz?.questions.length ?? 6;
  const palette = THEME_GRADIENTS[quiz?.theme ?? "neon"];
  const modeLabel =
    quiz?.mode === "open"
      ? "Açık Uçlu • 10 Üzerinden"
      : quiz?.mode === "versus"
        ? "Bu mu, O mu? • 5 sn"
        : "Klasik Kapışma • 10 sn";
  const initial = creator.trim().charAt(0).toUpperCase() || "Q";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background: palette.bg,
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.22)",
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            <span>QuizPop</span>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.2)",
              fontSize: 22,
              fontWeight: 700,
              color: "rgba(255,255,255,0.92)",
            }}
          >
            {count} Soru • {modeLabel}
          </div>
        </div>

        {/* Center invite */}
        <div style={{ display: "flex", alignItems: "center", gap: 38 }}>
          <div
            style={{
              width: 150,
              height: 150,
              borderRadius: 42,
              background: palette.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 78,
              fontWeight: 900,
              color: "#0b0d1f",
              boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
            }}
          >
            {initial}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: "rgba(255,255,255,0.75)",
              }}
            >
              Özel Arkadaşlık Testi Daveti
            </div>
            <div
              style={{
                fontSize: 64,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
              }}
            >
              {creator} seni
            </div>
            <div
              style={{
                fontSize: 66,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                background: palette.accent,
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              teste davet ediyor!
            </div>
          </div>
        </div>

        {/* Bottom CTA pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 26,
              fontWeight: 700,
              color: "rgba(255,255,255,0.8)",
            }}
          >
            İlk 6 kişiye katıl • Gizli istatistikleri aç!
          </div>
          <div
            style={{
              display: "flex",
              padding: "16px 34px",
              borderRadius: 999,
              background: palette.accent,
              color: "#0b0d1f",
              fontSize: 26,
              fontWeight: 900,
            }}
          >
            Hemen Oyna →
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
