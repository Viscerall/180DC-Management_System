import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const redirectTo = (formData.get("redirectTo") as string) || "/";

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    const url = new URL("/login?error=1", request.url);
    url.searchParams.set("redirectTo", redirectTo);
    return NextResponse.redirect(url);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const url = new URL("/login?error=1", request.url);
    url.searchParams.set("redirectTo", redirectTo);
    return NextResponse.redirect(url);
  }

  const { data: member } = await supabase
    .from("anggota")
    .select("id_anggota")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!member) {
    await supabase.auth.signOut();
    const url = new URL("/login?error=2", request.url);
    url.searchParams.set("redirectTo", redirectTo);
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(new URL(redirectTo, request.url));
}
