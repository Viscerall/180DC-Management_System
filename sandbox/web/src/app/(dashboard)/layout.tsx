import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { DrawerProvider } from "@/components/DrawerContext";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <DrawerProvider>
      <div className="min-h-screen bg-background">
        {/* Gradient strip at top */}
        <div
          className="fixed top-0 left-0 right-0 h-[6px] z-[60] lg:left-[240px]"
          style={{
            background: "linear-gradient(90deg, #55b441, #478a1a 45%, #fff)",
          }}
        />
        <Sidebar userEmail={user.email ?? ""} />
        <div className="lg:pl-[240px] min-h-screen">
          <Header />
          <main className="p-4 sm:p-6 lg:p-8 pt-20 lg:pt-8">{children}</main>
        </div>
      </div>
    </DrawerProvider>
  );
}