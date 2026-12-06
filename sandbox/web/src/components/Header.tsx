"use client";

import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useDrawer } from "./DrawerContext";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/proyek": "Proyek",
  "/deliverable": "Deliverable",
  "/penugasan": "Penugasan",
  "/evaluasi": "Evaluasi",
  "/anggota": "Anggota",
};

export function Header() {
  const pathname = usePathname();
  const { isOpen, toggle } = useDrawer();

  let basePath = "/";
  for (const path of Object.keys(pageTitles).sort((a, b) => b.length - a.length)) {
    if (pathname === path || pathname.startsWith(path + "/")) {
      basePath = path;
      break;
    }
  }

  const title = pageTitles[basePath] || "180DC IPB";

  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 bg-surface border-b border-border">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label={isOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isOpen}
            onClick={toggle}
            className="md:hidden flex h-11 w-11 items-center justify-center rounded-lg bg-surface border border-border text-primary-600"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <h1 className="text-lg md:text-xl font-semibold text-foreground">
            {title}
          </h1>
        </div>
        <div className="flex items-center gap-2" />
      </div>
    </header>
  );
}
