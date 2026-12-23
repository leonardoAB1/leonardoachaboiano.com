import { NextRequest, type NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Handles locale negotiation:
// - bare "/" -> detect via NEXT_LOCALE cookie, then Accept-Language, then
//   default locale, and redirect to the prefixed URL
// - unprefixed paths (e.g. "/cv") -> redirected to the resolved locale ("/en/cv")
// - already-prefixed paths (e.g. "/es/cv") -> served as-is, never auto-redirected
const handleLocale = createMiddleware(routing);

// Printed on the NFC cards and QR codes, so this address must never change.
// Where it leads can: edit CARD_TARGET.
const CARD_PATH = "/card";
const CARD_TARGET = "/contact";

export default function middleware(request: NextRequest): NextResponse {
  if (request.nextUrl.pathname !== CARD_PATH) return handleLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = CARD_TARGET;
  return handleLocale(new NextRequest(url, request));
}

export const config = {
  // Match all pathnames except API routes, Next internals, and files with an
  // extension (favicon.ico, robots.txt, sitemap.xml, manifest.webmanifest, ...).
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
