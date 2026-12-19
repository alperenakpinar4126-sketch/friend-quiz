import { ImageResponse } from "next/og";

export const alt = "QuizPop — Arkadaşların seni gerçekten tanıyor mu?";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 18% 18%, #7e22ce 0%, #0b0d1f 52%), radial-gradient(circle at 85% 82%, #0891b2 0%, #0b0d1f 55%)",
          backgroundColor: "#0b0d1f",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand pill */}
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
              gap: 16,
              padding: "12px 24px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.22)",
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "linear-gradient(135deg, #d946ef, #22d3ee)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
              }}
            >
              Q
            </div>
            <span>QuizPop</span>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: 999,
              background: "rgba(34,211,238,0.18)",
              border: "1px solid rgba(34,211,238,0.45)",
              color: "#a5f3fc",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            10 Dil • Viral Arena
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
            }}
          >
            Arkadaşların seni
          </div>
          <div
            style={{
              fontSize: 76,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              background: "linear-gradient(90deg, #e879f9, #a78bfa, #22d3ee)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            gerçekten tanıyor mu?
          </div>
          <div
            style={{
              marginTop: 8,
              fontSize: 28,
              color: "rgba(255,255,255,0.78)",
              fontWeight: 500,
            }}
          >
            30 saniyede testini kur • Süreye karşı yarış • İlk 6 kişiyi topla!
          </div>
        </div>

        {/* Bottom feature chips */}
        <div style={{ display: "flex", gap: 18 }}>
          <div
            style={{
              display: "flex",
              padding: "14px 26px",
              borderRadius: 999,
              background: "rgba(217,70,239,0.22)",
              border: "1px solid rgba(217,70,239,0.45)",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            x3 Kombo Çarpanı
          </div>
          <div
            style={{
              display: "flex",
              padding: "14px 26px",
              borderRadius: 999,
              background: "rgba(249,115,22,0.22)",
              border: "1px solid rgba(249,115,22,0.45)",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            Açık Uçlu 0–10 Puanlama
          </div>
          <div
            style={{
              display: "flex",
              padding: "14px 26px",
              borderRadius: 999,
              background: "rgba(16,185,129,0.22)",
              border: "1px solid rgba(16,185,129,0.45)",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            6 Arkadaş Kilidi
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
