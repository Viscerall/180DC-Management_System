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
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Login gagal." }, { status: 400 });
  }

  const { data: member } = await supabase
    .from("anggota")
    .select("id_anggota")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!member) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Akun belum terhubung ke data anggota. Hubungi admin 180DC." },
      { status: 400 }
    );
  }

  return NextResponse.json({ redirectTo: redirectTo.startsWith("/") ? redirectTo : "/" });
}