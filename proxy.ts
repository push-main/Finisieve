import { auth } from "@/auth";
import type { NextRequest } from "next/server";

export async function proxy(req: NextRequest) {
  const session = await auth();
  if (!session?.user && req.nextUrl.pathname.startsWith("/dashboard")) {
    return Response.redirect(new URL("/", req.nextUrl.origin));
  }
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
