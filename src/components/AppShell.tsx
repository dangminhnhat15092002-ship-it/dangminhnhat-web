"use client";
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
const SearchContext = createContext("");
export function useToolSearch() { return useContext(SearchContext); }
export default function AppShell({ children }: { children: ReactNode }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  if (pathname === "/whiteboard" || pathname === "/dao-dong-dieu-hoa") return <>{children}</>;
  return <SearchContext.Provider value={searchQuery}><div className="flex min-h-screen flex-col bg-[#FAFAFA] text-neutral-900"><Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} onToggleMobileMenu={() => setMobileMenuOpen(true)} /><div className="flex flex-1"><Sidebar isOpenMobile={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} /><main className="mx-auto w-full max-w-7xl flex-1 p-5 sm:p-8">{children}</main></div></div></SearchContext.Provider>;
}
