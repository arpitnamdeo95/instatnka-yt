import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_ROUTES = ["/course", "/account", "/admin", "/partner", "/dashboard"];

const POSTPONED_QUIZ_MOCK_ROUTES = [
  "/daily",
  "/mock-tests",
  "/weak-topics",
  "/results",
  "/leaderboard",
  "/maps",
  "/rapid-fire",
  "/challenge",
  "/saved",
  "/pricing",
];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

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
  const flashcardsEnabled = process.env.NEXT_PUBLIC_FEATURE_FLASHCARDS === "true";
  const quizzesMocksEnabled =
    process.env.NEXT_PUBLIC_FEATURE_QUIZZES_MOCKS === "true";

  if (!flashcardsEnabled && pathname.startsWith("/flashcards")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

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

  const isProtected = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));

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
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
