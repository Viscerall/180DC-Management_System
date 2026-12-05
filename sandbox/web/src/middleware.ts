import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // Skip internal Next.js requests (RSC payload, etc.)
  if (
    request.nextUrl.searchParams.has("_rsc") ||
    request.nextUrl.pathname.startsWith("/_next/") ||
    request.nextUrl.pathname.startsWith("/api/") ||
    request.headers.get("x-nextjs-data") === "1"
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
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value }) => supabaseResponse.cookies.set(name, value));
        },
      },
    }
  );

  // Refresh session on ALL routes (including root) so server components can read user
  await supabase.auth.getUser();

  const isLoginRoute =
    request.nextUrl.pathname === "/login" ||
    request.nextUrl.pathname === "/auth/login";

  const isProtectedRoute =
    request.nextUrl.pathname.startsWith("/proyek") ||
    request.nextUrl.pathname.startsWith("/deliverable") ||
    request.nextUrl.pathname.startsWith("/penugasan") ||
    request.nextUrl.pathname.startsWith("/evaluasi") ||
    request.nextUrl.pathname.startsWith("/anggota");

  if (isProtectedRoute && !supabaseResponse.headers.get("x-user")) {
    // We can't easily check user here after getUser() without awaiting again
    // Let the server component handle root redirect
    // For protected routes, redirect to login
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirectTo", request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/", "/proyek/:path*", "/deliverable/:path*", "/penugasan/:path*", "/evaluasi/:path*", "/anggota/:path*", "/auth/:path*"],
};
