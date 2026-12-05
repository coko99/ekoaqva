import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { GATE_COOKIE, safeNext, validGate } from "./lib/gate";
import { internalToPublic } from "./lib/paths";

function isGatePath(pathname: string) {
  return (
    pathname === "/ulaz" ||
    pathname.startsWith("/ulaz/") ||
    pathname === "/api/gate" ||
    pathname.startsWith("/api/gate/") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  );
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/s/")) {
    const target = internalToPublic(pathname);
    if (target) {
      const url = request.nextUrl.clone();
      url.pathname = target;
      return NextResponse.redirect(url, 308);
    }
  }

  const gateOn = process.env.SITE_INDEXABLE !== "true" && process.env.SITE_GATE !== "false";
  if (gateOn && !isGatePath(pathname)) {
    const open = await validGate(request.cookies.get(GATE_COOKIE)?.value);
    if (!open) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unesite šifru za ulazak na sajt." }, { status: 401 });
      }
      const url = request.nextUrl.clone();
      url.pathname = "/ulaz/";
      url.search = "";
      const next = safeNext(`${pathname}${search}`);
      if (next !== "/") url.searchParams.set("next", next);
      return NextResponse.redirect(url);
    }
  }

  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname);
  const locale =
    pathname === "/en" || pathname.startsWith("/en/") ? "en" : "sr";
  headers.set("x-locale", locale);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|media/|docs/|favicon.ico|icon.png).*)",
  ],
};
