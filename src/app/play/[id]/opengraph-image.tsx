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

const THEME_STYLES: Record<
  ThemeId,
  { bg: string; accent: string; accentText: string; badgeBg: string }
> = {
  neon: {
    bg: "linear-gradient(135deg, #1e1045 0%, #3b0764 52%, #0c4a6e 100%)",
    accent: "linear-gradient(135deg, #e879f9 0%, #22d3ee 100%)",
    accentText: "#f0abfc",
    badgeBg: "rgba(232,121,249,0.22)",
  },
  sunset: {
    bg: "linear-gradient(135deg, #431407 0%, #881337 52%, #451a03 100%)",
    accent: "linear-gradient(135deg, #fb923c 0%, #fb7185 100%)",
    accentText: "#fdba74",
    badgeBg: "rgba(251,146,60,0.22)",
  },
  mint: {
    bg: "linear-gradient(135deg, #022c22 0%, #115e59 52%, #0c4a6e 100%)",
    accent: "linear-gradient(135deg, #34d399 0%, #38bdf8 100%)",
    accentText: "#6ee7b7",
    badgeBg: "rgba(52,211,153,0.22)",
  },
  berry: {
    bg: "linear-gradient(135deg, #1e1b4b 0%, #581c87 52%, #831843 100%)",
    accent: "linear-gradient(135deg, #818cf8 0%, #f472b6 100%)",
    accentText: "#c4b5fd",
    badgeBg: "rgba(192,132,252,0.22)",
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
  const style = THEME_STYLES[quiz?.theme ?? "neon"];
  const modeLabel =
    quiz?.mode === "open"
      ? "Açık Uçlu (10 Üzerinden)"
      : quiz?.mode === "versus"
        ? "Bu mu, O mu? (5 sn)"
        : "Klasik Kapışma (10 sn)";
  const initial = creator.trim().charAt(0).toUpperCase() || "Q";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "58px 70px",
          background: style.bg,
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
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "12px 26px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.25)",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            QuizPop
          </div>

          <div
            style={{
              display: "flex",
              padding: "12px 26px",
              borderRadius: "999px",
              background: style.badgeBg,
              border: "1px solid rgba(255,255,255,0.25)",
              fontSize: "24px",
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            {`${count} Soru • ${modeLabel}`}
          </div>
        </div>

        {/* Center invite */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "40px",
            width: "100%",
          }}
        >
          <div
            style={{
              width: "160px",
              height: "160px",
              borderRadius: "42px",
              background: style.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "84px",
              fontWeight: 900,
              color: "#0b0d1f",
            }}
          >
            {initial}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "28px",
                fontWeight: 700,
                color: "rgba(255,255,255,0.8)",
              }}
            >
              Özel Arkadaşlık Testi Daveti
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "62px",
                fontWeight: 900,
                lineHeight: 1.05,
                color: "#ffffff",
              }}
            >
              {`${creator}: Beni herkesten`}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "62px",
                fontWeight: 900,
                lineHeight: 1.05,
                color: style.accentText,
              }}
            >
              daha iyi tanıyor musun?
            </div>
          </div>
        </div>

        {/* Bottom CTA bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "26px",
              fontWeight: 700,
              color: "rgba(255,255,255,0.85)",
            }}
          >
            İlk 6 kişiye katıl • Gizli istatistikleri aç!
          </div>
          <div
            style={{
              display: "flex",
              padding: "16px 36px",
              borderRadius: "999px",
              background: style.accent,
              color: "#0b0d1f",
              fontSize: "26px",
              fontWeight: 900,
            }}
          >
            Hemen Oyna
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
