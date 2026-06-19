import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/admin-auth";

export async function ensureAdminRequest(request: Request) {
  if (!(await requireAdminAuth(request.headers.get("authorization")))) {
    return {
      ok: false as const,
      response: new NextResponse("Authentication required.", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="CalculatorMap Admin", charset="UTF-8"',
          "Cache-Control": "private, no-store"
        }
      })
    };
  }

  return { ok: true as const, response: null };
}
