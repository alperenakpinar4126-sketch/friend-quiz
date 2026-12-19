import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";
import { SiteHeader } from "@/components/SiteHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://friend-quiz-gamma.vercel.app"),
  title: "QuizPop — Arkadaşların Seni Gerçekten Tanıyor mu?",
  description:
    "30 saniyede 10 dilli testini kur, WhatsApp veya Story'de paylaş. Arkadaşlarınla bağın ne kadar güçlü öğren!",
  openGraph: {
    title: "QuizPop — Arkadaşların Seni Gerçekten Tanıyor mu?",
    description:
      "30 saniyede testini kur, WhatsApp'ta paylaş. Arkadaşlarınla bağın ne kadar güçlü öğren! Klasik, Bu mu O mu & Açık Uçlu (0–10 puanlama).",
    type: "website",
    siteName: "QuizPop",
    locale: "tr_TR",
  },
  twitter: {
    card: "summary_large_image",
    title: "QuizPop — Arkadaşların Seni Gerçekten Tanıyor mu?",
    description:
      "30 saniyede testini kur, WhatsApp'ta paylaş. Arkadaşlarınla bağın ne kadar güçlü öğren!",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans text-white">
        {adsenseClient && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        <LocaleProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
            {children}
          </main>
          <footer className="border-t border-white/10 bg-[#0b0d1f]/60 backdrop-blur-md">
            <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/55 sm:flex-row sm:px-6">
              <div className="font-semibold">
                <span className="text-white/85">QuizPop</span> · 10 Dil · Viral Arkadaşlık Arenası
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 font-semibold">
                <Link href="/create" className="transition hover:text-cyan-300">
                  + Test Oluştur
                </Link>
                <Link href="/dashboard" className="transition hover:text-fuchsia-300">
                  Testlerim
                </Link>
                <Link href="/privacy" className="transition hover:text-white">
                  Gizlilik
                </Link>
                <Link href="/terms" className="transition hover:text-white">
                  Şartlar
                </Link>
              </div>
            </div>
          </footer>
        </LocaleProvider>
        <Analytics />
      </body>
    </html>
  );
}
