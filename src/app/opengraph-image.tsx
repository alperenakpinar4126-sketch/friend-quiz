import { ImageResponse } from "next/og";

export const alt = "QuizPop — Beni herkesten daha iyi tanıyor musun?";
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
          width: "1200px",
          height: "630px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "56px 68px",
          background:
            "linear-gradient(135deg, #120b2e 0%, #2a0c4e 52%, #083344 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
          gap: "44px",
        }}
      >
        {/* Left side: Headline & CTA */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            height: "100%",
            width: "56%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #d946ef 0%, #22d3ee 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 900,
                color: "#0b0d1f",
              }}
            >
              Q
            </div>
            <div style={{ display: "flex", fontSize: "32px", fontWeight: 900 }}>
              QuizPop
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div
              style={{
                display: "flex",
                fontSize: "58px",
                fontWeight: 900,
                lineHeight: 1.06,
                color: "#ffffff",
              }}
            >
              Beni herkesten
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "58px",
                fontWeight: 900,
                lineHeight: 1.06,
                color: "#f0abfc",
              }}
            >
              daha iyi tanıyor
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "58px",
                fontWeight: 900,
                lineHeight: 1.06,
                color: "#67e8f9",
              }}
            >
              musun?
            </div>
            <div
              style={{
                display: "flex",
                marginTop: "10px",
                fontSize: "24px",
                color: "rgba(255,255,255,0.78)",
                fontWeight: 600,
              }}
            >
              10 Soru • Süre • Kombo x3 • Liderlik Tablosu
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                display: "flex",
                padding: "16px 34px",
                borderRadius: "999px",
                background: "linear-gradient(90deg, #d946ef 0%, #22d3ee 100%)",
                color: "#0b0d1f",
                fontSize: "26px",
                fontWeight: 900,
              }}
            >
              Teste Başla
            </div>
            <div
              style={{
                display: "flex",
                padding: "14px 24px",
                borderRadius: "999px",
                background: "rgba(255,255,255,0.12)",
                fontSize: "22px",
                fontWeight: 700,
                color: "#ffffff",
              }}
            >
              10 Dil
            </div>
          </div>
        </div>

        {/* Right side: Quiz screen mockup card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "40%",
            height: "500px",
            borderRadius: "36px",
            padding: "28px",
            background: "rgba(11,13,31,0.82)",
            border: "2px solid rgba(232,121,249,0.45)",
            justifyContent: "space-between",
          }}
        >
          {/* Mock HUD */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            <span style={{ color: "rgba(255,255,255,0.8)" }}>Soru 3/10</span>
            <span
              style={{
                padding: "6px 14px",
                borderRadius: "999px",
                background: "rgba(249,115,22,0.28)",
                color: "#fdba74",
                fontSize: "18px",
              }}
            >
              x3 Kombo
            </span>
          </div>

          {/* Mock timer bar */}
          <div
            style={{
              display: "flex",
              width: "100%",
              height: "12px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.14)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: "72%",
                height: "100%",
                borderRadius: "999px",
                background: "linear-gradient(90deg, #e879f9 0%, #22d3ee 100%)",
              }}
            />
          </div>

          {/* Mock question */}
          <div
            style={{
              display: "flex",
              fontSize: "26px",
              fontWeight: 900,
              color: "#ffffff",
              lineHeight: 1.2,
              textAlign: "center",
              justifyContent: "center",
            }}
          >
            İdeal hafta sonu planım hangisi?
          </div>

          {/* Mock options */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                padding: "14px 20px",
                borderRadius: "16px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              Evde film & yemek
            </div>
            <div
              style={{
                display: "flex",
                padding: "14px 20px",
                borderRadius: "16px",
                background: "rgba(16,185,129,0.28)",
                border: "2px solid #34d399",
                fontSize: "20px",
                fontWeight: 800,
                color: "#d1fae5",
              }}
            >
              Arkadaşlarla kafe
            </div>
            <div
              style={{
                display: "flex",
                padding: "14px 20px",
                borderRadius: "16px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              Doğa yürüyüşü
            </div>
          </div>

          {/* Mock footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              fontSize: "17px",
              fontWeight: 700,
              color: "#a5f3fc",
            }}
          >
            Arkadaşlarınla bağın ne kadar güçlü öğren!
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
