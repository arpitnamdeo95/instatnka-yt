import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_ROUTES = [
  "/course",
  "/account",
  "/admin",
  "/partner",
  "/dashboard",
  "/word-rain",
  "/flashcards",
  "/mock-tests",
  "/weak-topics",
  "/daily",
  "/results",
  "/practice",
  "/rapid-fire",
];

const POSTPONED_QUIZ_MOCK_ROUTES = [
  "/leaderboard",
  "/maps",
  "/challenge",
  "/saved",
  "/pricing",
];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Machine-to-machine endpoints verify their own HMAC / Bearer secrets directly
  if (pathname === "/api/payments/webhook" || pathname.startsWith("/api/cron/")) {
    return NextResponse.next();
  }

  // If Supabase OAuth/Magic Link redirects to "/" with ?code=..., forward to /auth/callback
  if (pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const cbUrl = new URL("/auth/callback", request.url);
    request.nextUrl.searchParams.forEach((v, k) => cbUrl.searchParams.set(k, v));
    if (!cbUrl.searchParams.has("next")) {
      cbUrl.searchParams.set("next", "/course");
    }
    return NextResponse.redirect(cbUrl);
  }

  // Hide postponed routes behind feature flags (off by default)
  const quizzesMocksEnabled =
    process.env.NEXT_PUBLIC_FEATURE_QUIZZES_MOCKS === "true";

  if (
    !quizzesMocksEnabled &&
    POSTPONED_QUIZ_MOCK_ROUTES.some((route) => pathname.startsWith(route))
  ) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If Supabase is not configured yet (demo/preview mode), allow navigation
  if (!supabaseUrl || !supabaseKey || supabaseUrl.includes("placeholder")) {
    return NextResponse.next();
  }

  // API routes enforce their own auth/admin guards directly; skip redundant proxy round-trip
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  const isProtected = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-"));

  // Guest Mode: allow unauthenticated visitors to explore the main Student Panel (/dashboard)
  // with paid modules and premium tools locked until purchase.
  const isGuestDashboardRequest =
    pathname === "/dashboard" &&
    (request.nextUrl.searchParams.get("guest") === "1" ||
      request.cookies.get("mgk_guest_mode")?.value === "1");

  if (!hasSupabaseCookie && isGuestDashboardRequest) {
    const res = NextResponse.next();
    if (request.nextUrl.searchParams.get("guest") === "1") {
      res.cookies.set("mgk_guest_mode", "1", {
        path: "/",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    return res;
  }

  // Fast-path for anonymous visitors with no session cookie: 0ms, zero network round-trips
  if (!hasSupabaseCookie) {
    if (isProtected) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtected && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Enforce admin role on /admin routes and partner/admin role on /partner
  if ((pathname.startsWith("/admin") || pathname.startsWith("/partner")) && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (pathname.startsWith("/admin") && profile?.role !== "admin") {
      return NextResponse.redirect(new URL("/course", request.url));
    }

    if (
      pathname.startsWith("/partner") &&
      profile?.role !== "admin" &&
      profile?.role !== "partner"
    ) {
      return NextResponse.redirect(new URL("/course", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2)$).*)",
  ],
};
