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

  const isDashboardRoute =
    request.nextUrl.pathname === "/" ||
    request.nextUrl.pathname.startsWith("/proyek") ||
    request.nextUrl.pathname.startsWith("/deliverable") ||
    request.nextUrl.pathname.startsWith("/penugasan") ||
    request.nextUrl.pathname.startsWith("/evaluasi") ||
    request.nextUrl.pathname.startsWith("/anggota");
  const isLoginRoute =
    request.nextUrl.pathname === "/login" ||
    request.nextUrl.pathname === "/auth/login";

  if (isDashboardRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  if (user) {
    let anggota = null;
    try {
      const { data } = await supabase
        .from("anggota")
        .select("id_anggota")
        .eq("auth_user_id", user.id)
        .maybeSingle();
      anggota = data;
    } catch {
      anggota = { id_anggota: "UNLINKED" };
    }

    if (isLoginRoute) {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }

    if (!anggota && (request.nextUrl.pathname === "/" || isDashboardRoute)) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("message", "Account not provisioned yet.");
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/", "/proyek/:path*", "/deliverable/:path*", "/penugasan/:path*", "/evaluasi/:path*", "/anggota/:path*", "/auth/:path*"],
};