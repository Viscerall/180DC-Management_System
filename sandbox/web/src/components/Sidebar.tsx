"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  CheckSquare,
  BarChart2,
  Users,
  X,
  LogOut,
} from "lucide-react";
import { useDrawer } from "./DrawerContext";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Proyek", href: "/proyek", icon: FolderKanban },
  { name: "Deliverable", href: "/deliverable", icon: FileText },
  { name: "Penugasan", href: "/penugasan", icon: CheckSquare },
  { name: "Evaluasi", href: "/evaluasi", icon: BarChart2 },
  { name: "Anggota", href: "/anggota", icon: Users },
];

export function Sidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const { isOpen, open, close } = useDrawer();

  return (
    <>
      {/* Mobile: close button (top-right when drawer open) */}
      {isOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={close}
          className="fixed top-3 right-3 z-[55] flex h-11 w-11 items-center justify-center rounded-lg bg-surface border border-border text-foreground shadow-sm lg:hidden"
        >
          <X size={22} />
        </button>
      )}

      {/* Mobile: overlay */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={close}
          className="fixed inset-0 z-[48] bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[240px] bg-surface border-r border-border transition-all duration-200 ease-in-out lg:visible lg:translate-x-0 ${
          isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex flex-col items-center p-4 border-b border-border bg-surface">
            <Link href="/" onClick={close}>
              <img
                src="/180dc-logo.png"
                alt="180DC IPB"
                width={180}
                height={52}
                className="w-[180px] h-auto object-contain"
              />
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 pt-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href + "/"));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={close}
                  className={`flex items-center gap-3 px-3 py-2.5 min-h-[44px] text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? "bg-primary-100 text-primary-700 border-l-3 border-primary-600"
                      : "text-muted-foreground hover:bg-primary-50 hover:text-primary-700"
                  }`}
                >
                  <item.icon
                    size={20}
                    className={isActive ? "text-primary-600" : "text-muted-foreground"}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User info + logout */}
          <div className="p-4 border-t border-border">
            <div className="flex items-center">
              <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
                <span className="text-sm font-semibold text-primary-600">
                  {userEmail.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="ml-3 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {userEmail}
                </p>
                <p className="text-xs text-muted-foreground">
                  Anggota 180DC
                </p>
              </div>
            </div>
            <form action="/api/auth/signout" method="POST" className="mt-3">
              <button
                type="submit"
                className="w-full flex items-center gap-2 min-h-[44px] px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <LogOut size={16} />
                Keluar
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}