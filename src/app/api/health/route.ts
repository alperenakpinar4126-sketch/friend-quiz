import { NextResponse } from "next/server";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const key = serviceKey || anonKey;

  if (!url || !key) {
    return NextResponse.json({
      hasUrl: Boolean(url),
      hasKey: Boolean(key),
      dbOk: false,
      reason: "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY",
    });
  }

  const headers: Record<string, string> = { apikey: key };
  if (!key.startsWith("sb_")) {
    headers.Authorization = `Bearer ${key}`;
  }

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/quizzes?select=id&limit=1`, {
      headers,
      cache: "no-store",
    });
    const text = await res.text();
    return NextResponse.json({
      hasUrl: true,
      hasKey: true,
      keyType: key.startsWith("sb_") ? "publishable_or_secret" : "jwt",
      status: res.status,
      dbOk: res.ok,
      detail: res.ok ? "ok" : text,
    });
  } catch (err) {
    return NextResponse.json({
      hasUrl: true,
      hasKey: true,
      dbOk: false,
      detail: err instanceof Error ? err.message : "Network error",
    });
  }
}
