import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "super-secret-gym-key-change-me-in-production"
);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Paths that are fully public
  const publicPaths = [
    "/", // marketing landing page
    "/login",
    "/inout",
    "/api/auth/login",
    "/api/attendance/scan",
    "/api/attendance/stats",
  ];

  // Check if pathname matches public paths or static assets
  const isPublic =
    publicPaths.some((path) => pathname === path || pathname.startsWith(path + "/")) ||
    pathname.includes(".") || // static files (favicon.ico, png, etc.)
    pathname.startsWith("/_next"); // static next files

  if (isPublic) {
    // If user is already logged in and tries to go to login page, redirect them to dashboard
    if (pathname === "/login") {
      const token = request.cookies.get("gym_session")?.value;
      if (token) {
        try {
          await jwtVerify(token, JWT_SECRET);
          return NextResponse.redirect(new URL("/dashboard", request.url));
        } catch (e) {
          // invalid token, clear it and let them access login page
        }
      }
    }
    return NextResponse.next();
  }

  // Check authentication token
  const token = request.cookies.get("gym_session")?.value;

  if (!token) {
    return handleUnauthorized(request);
  }

  try {
    // Verify token
    await jwtVerify(token, JWT_SECRET);
    return NextResponse.next();
  } catch (error) {
    return handleUnauthorized(request);
  }
}

function handleUnauthorized(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // If it's an API route, return 401 JSON
  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Unauthorized. Please log in." },
      { status: 401 }
    );
  }

  // Otherwise, redirect to login page
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("from", pathname);
  
  const response = NextResponse.redirect(loginUrl);
  response.cookies.delete("gym_session");
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
