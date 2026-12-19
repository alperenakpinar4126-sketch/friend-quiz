import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 18,
          background:
            "linear-gradient(135deg, #d946ef 0%, #8b5cf6 52%, #22d3ee 100%)",
          color: "white",
          fontSize: 38,
          fontWeight: 900,
        }}
      >
        Q
      </div>
    ),
    { ...size }
  );
}
