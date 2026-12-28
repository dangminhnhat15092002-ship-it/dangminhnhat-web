"use client";

import Link from "next/link";
import Icon from "./Icon";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onToggleMobileMenu: () => void;
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

export default function Navbar({
  searchQuery,
  onSearchChange,
  onToggleMobileMenu,
  onToggleSidebar,
  sidebarCollapsed,
}: NavbarProps) {
  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-neutral-200 bg-white px-3 sm:px-4 lg:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="rounded-md border border-neutral-200 p-1.5 text-neutral-600 hover:bg-neutral-100 lg:hidden"
          aria-label="Mở menu"
          title="Mở menu"
        >
          <Icon name="menu" className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden rounded-md border border-neutral-200 p-1.5 text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950 lg:inline-flex"
          aria-label={sidebarCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
          aria-expanded={!sidebarCollapsed}
          title={sidebarCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
        >
          <Icon name="menu" className="h-4 w-4" />
        </button>
        <Link href="/" className="group flex min-w-0 items-center gap-2.5">
          <img src="/images/dmn-mark.svg" alt="DMN" className="h-7 w-7 shrink-0 object-contain" />
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[15px] font-semibold tracking-tight text-neutral-900">dangminhnhat.io.vn</span>
            <span className="hidden rounded border border-teal-200/80 bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-700 sm:inline-block">Learning Lab</span>
          </div>
        </Link>
      </div>
      <div className="relative w-full max-w-xs sm:max-w-sm">
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Tìm kiếm công cụ, học liệu..."
          aria-label="Tìm kiếm công cụ, học liệu"
          className="h-9 w-full rounded-md border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-900 focus:bg-white focus:outline-none"
        />
      </div>
    </header>
  );
}
