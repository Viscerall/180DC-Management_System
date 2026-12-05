import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // Skip internal Next.js requests (RSC payload, etc.)
  // Also skip root path for RSC requests to prevent redirect loop after login
  if (
    request.nextUrl.searchParams.has("_rsc") ||
    request.nextUrl.pathname.startsWith("/_next/") ||
    request.nextUrl.pathname.startsWith("/api/") ||
    request.headers.get("x-nextjs-data") === "1" ||
    (request.nextUrl.pathname === "/" && request.nextUrl.searchParams.has("_rsc"))
  ) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value }) =>
            supabaseResponse.cookies.set(name, value)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isLoginRoute =
    request.nextUrl.pathname === "/login" ||
    request.nextUrl.pathname === "/auth/login";

  // Only redirect unauthenticated users from protected routes
  // Protected routes: proyek, deliverable, penugasan, evaluasi, anggota
  // Root "/" is handled by dashboard layout server component
  const isProtectedRoute =
    request.nextUrl.pathname.startsWith("/proyek") ||
    request.nextUrl.pathname.startsWith("/deliverable") ||
    request.nextUrl.pathname.startsWith("/penugasan") ||
    request.nextUrl.pathname.startsWith("/evaluasi") ||
    request.nextUrl.pathname.startsWith("/anggota");

  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  // Don't redirect logged-in users from login page - let the client handle it
  // This prevents redirect loop with window.location.href

  return supabaseResponse;
}

export const config = {
  matcher: ["/proyek/:path*", "/deliverable/:path*", "/penugasan/:path*", "/evaluasi/:path*", "/anggota/:path*", "/auth/:path*"],
};