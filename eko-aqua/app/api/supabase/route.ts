import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { supabaseAdmin, supabaseConfig } from "@/lib/supabase";

function present(value: string) {
  return value.length > 0;
}

function probeReason(code: string) {
  if (code === "42P01" || code === "PGRST205") return "missing-table" as const;
  return "unreachable" as const;
}

export async function GET() {
  const user = await currentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Samo administracija." }, { status: 403 });
  }
  const config = supabaseConfig();
  const status = {
    configured: config.configured,
    hasUrl: present(config.url),
    hasPublishableKey: present(config.publishableKey),
    hasSecretKey: present(config.secretKey),
    hasJwks: present(config.jwksUrl),
  };

  if (!config.configured) return NextResponse.json(status);

  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ ...status, ok: false, reason: "unreachable" });

  try {
    const { error } = await admin.from("orders").select("id").limit(1);
    if (!error) return NextResponse.json({ ...status, ok: true });
    return NextResponse.json({ ...status, ok: false, reason: probeReason(error.code ?? "") });
  } catch {
    return NextResponse.json({ ...status, ok: false, reason: "unreachable" });
  }
}
