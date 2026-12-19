"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  slot?: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

const CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export function AdSlot({
  slot = "",
  format = "auto",
  className = "",
}: AdSlotProps) {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!CLIENT_ID || !slot || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // ignore adblock or duplicate push errors
    }
  }, [slot]);

  // Stay completely hidden until AdSense is configured and approved
  if (!CLIENT_ID || !slot) {
    return null;
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-2 text-center ${className}`}
    >
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-white/35">
        Reklam
      </div>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={CLIENT_ID}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
