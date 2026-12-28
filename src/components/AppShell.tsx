"use client";

import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const SearchContext = createContext("");
export function useToolSearch() { return useContext(SearchContext); }

const STANDALONE_ROUTES = new Set([
  "/quan-tri-ca-thi",
  "/whiteboard",
  "/dao-dong-dieu-hoa",
]);

export default function AppShell({ children }: { children: ReactNode }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();

  // Admin console and dedicated workspaces own their entire viewport. Student exam lobby stays inside the shared app shell; the exam iframe requests fullscreen only after the student starts.
  if (STANDALONE_ROUTES.has(pathname)) return <>{children}</>;

  return (
    <SearchContext.Provider value={searchQuery}>
      <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[#FAFAFA] text-neutral-900">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onToggleMobileMenu={() => setMobileMenuOpen(true)}
          onToggleSidebar={() => setSidebarCollapsed((value) => !value)}
          sidebarCollapsed={sidebarCollapsed}
        />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {!sidebarCollapsed && (
            <Sidebar
              isOpenMobile={mobileMenuOpen}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />
          )}
          <main className="min-h-0 min-w-0 w-full flex-1 overflow-x-hidden overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </SearchContext.Provider>
  );
}
