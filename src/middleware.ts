import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { timingSafeEqualStrings } from "@/lib/admin-auth";

const ADMIN_PATH_PREFIX = "/admin";
const ADMIN_API_PATH_PREFIX = "/api/admin";
const ADMIN_REALM = 'Basic realm="CalculatorMap Admin", charset="UTF-8"';

function isAdminRoute(pathname: string) {
  return (
    pathname === ADMIN_PATH_PREFIX ||
    pathname.startsWith(`${ADMIN_PATH_PREFIX}/`) ||
    pathname === ADMIN_API_PATH_PREFIX ||
    pathname.startsWith(`${ADMIN_API_PATH_PREFIX}/`)
  );
}

function unauthorizedResponse() {
  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": ADMIN_REALM,
      "Cache-Control": "private, no-store"
    }
  });
}

export async function middleware(request: NextRequest) {
  if (isAdminRoute(request.nextUrl.pathname)) {
    if (!(await timingSafeEqualStrings(request.headers.get("authorization")))) {
      return unauthorizedResponse();
    }
  }

  return NextResponse.next();
}

export const config = {
  // Run only for admin pages and admin API routes. The www->apex redirect is
  // configured at the Cloudflare edge so it doesn't need to live here.
  matcher: ["/admin/:path*", "/api/admin/:path*"]
};
