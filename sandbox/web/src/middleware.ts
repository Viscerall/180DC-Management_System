import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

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

  // Refresh session if expired - required for Server Components
  await supabase.auth.getUser();

  // Protected routes - dashboard (served at root paths due to route group)
  const isDashboardRoute =
    request.nextUrl.pathname === "/" ||
    request.nextUrl.pathname.startsWith("/proyek") ||
    request.nextUrl.pathname.startsWith("/deliverable") ||
    request.nextUrl.pathname.startsWith("/penugasan") ||
    request.nextUrl.pathname.startsWith("/evaluasi") ||
    request.nextUrl.pathname.startsWith("/anggota");
  const isAuthRoute = request.nextUrl.pathname.startsWith("/auth");

  if (isDashboardRoute) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirectTo", request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }

    // Check if user has anggota record linked (optional if auth_user_id column not yet added)
    let anggota = null;
    try {
      const { data } = await supabase
        .from("anggota")
        .select("id_anggota")
        .eq("auth_user_id", user.id)
        .single();
      anggota = data;
    } catch {
      // Column might not exist yet (migration pending); allow access
      console.warn("auth_user_id column check failed, allowing access");
    }

    if (anggota === null) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("message", "Account not provisioned yet.");
      return NextResponse.redirect(url);
    }
  }

  if (isAuthRoute) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/", "/proyek/:path*", "/deliverable/:path*", "/penugasan/:path*", "/evaluasi/:path*", "/anggota/:path*", "/auth/:path*"],
};