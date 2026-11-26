import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-gym-key-change-me-in-production"
);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const publicPaths = [
    "/",
    "/login",
    "/inout",
    "/upgrade",
    "/api/auth/login",
    "/api/attendance/scan",
    "/api/attendance/stats",
    "/api/subscriptions/request",
  ];

  const isPublic =
    publicPaths.some((path) => pathname === path || pathname.startsWith(path + "/")) ||
    pathname.includes(".") ||
    pathname.startsWith("/_next");

  if (isPublic) {
    if (pathname === "/login") {
      const token = request.cookies.get("gym_session")?.value;
      if (token) {
        try {
          await jwtVerify(token, JWT_SECRET);
          return NextResponse.redirect(new URL("/dashboard", request.url));
        } catch {
          // Invalid sessions can continue to the login page.
        }
      }
    }
    return NextResponse.next();
  }

  const token = request.cookies.get("gym_session")?.value;
  if (!token) return handleUnauthorized(request);

  try {
    await jwtVerify(token, JWT_SECRET);
    return NextResponse.next();
  } catch {
    return handleUnauthorized(request);
  }
}

function handleUnauthorized(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("from", pathname);
  const response = NextResponse.redirect(loginUrl);
  response.cookies.delete("gym_session");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};