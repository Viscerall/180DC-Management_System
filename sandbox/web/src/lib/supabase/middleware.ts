import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const refreshToken = async (request: NextRequest) => {
  let user = request.cookies.get("sb-access-token")?.value ?? null;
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

  // Do not run code between createClient and auth.getUser().
  // If you do, make sure both are in the same try-catch block.
  const {
    data: { user: updatedUser },
  } = await supabase.auth.getUser();

  if (
    !updatedUser &&
    process.env.NODE_ENV === "production" &&
    request.nextUrl.pathname !== "/auth/login"
  ) {
    // no user, redirect to login
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  return {
    supabase,
    user: updatedUser,
    request,
    response: supabaseResponse,
  };
};

export { refreshToken };