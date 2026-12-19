import type { Metadata } from "next";
import { dbGetQuiz } from "@/lib/server-store";
import {
  DEMO_OPEN_QUIZ,
  DEMO_QUIZ,
  DEMO_VERSUS_QUIZ,
  type Quiz,
} from "@/lib/quiz-store";

async function loadQuizForMeta(id: string): Promise<Quiz | null> {
  if (id === "demo") return DEMO_QUIZ;
  if (id === "demo-versus") return DEMO_VERSUS_QUIZ;
  if (id === "demo-open") return DEMO_OPEN_QUIZ;
  try {
    return await dbGetQuiz(id);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const quiz = await loadQuizForMeta(id);

  if (!quiz) {
    return {
      title: "QuizPop — Arkadaşını Teste Davet Et",
      description:
        "Kendi testini 30 saniyede kur, WhatsApp'ta paylaş ve ilk 6 arkadaşını topla!",
    };
  }

  const modeLabel =
    quiz.mode === "open"
      ? "Açık Uçlu (10 Üzerinden)"
      : quiz.mode === "versus"
        ? "Bu mu, O mu? (5 sn)"
        : "Klasik Kapışma (10 sn)";

  const title = `${quiz.creatorName}: Beni herkesten daha iyi tanıyor musun?`;
  const description = `${quiz.questions.length} soru • ${modeLabel} • Bakalım ${quiz.creatorName} seni ne kadar tanıyor? Hemen çöz ve liderlik tablosuna gir!`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "QuizPop",
      images: [
        {
          url: `/play/${id}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: title,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/play/${id}/opengraph-image`],
    },
  };
}

export default function PlayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
