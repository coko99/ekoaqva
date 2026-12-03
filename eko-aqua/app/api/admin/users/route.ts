import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { updateUserStatus, type UserStatus } from "@/lib/store";

const statuses: UserStatus[] = ["active", "pending", "suspended"];

export async function POST(request: Request) {
  const admin = await currentUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Samo administracija." }, { status: 403 });
  }
  const body = (await request.json().catch(() => null)) as { id?: string; status?: string } | null;
  const status = body?.status;
  if (!body?.id || !status || !statuses.includes(status as UserStatus)) {
    return NextResponse.json({ error: "Neispravan zahtev." }, { status: 400 });
  }
  const user = updateUserStatus(body.id, status as UserStatus);
  if (!user) return NextResponse.json({ error: "Nalog nije pronađen." }, { status: 404 });
  return NextResponse.json({ ok: true, status: user.status });
}
