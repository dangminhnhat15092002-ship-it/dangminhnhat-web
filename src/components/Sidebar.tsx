"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

interface SidebarProps { isOpenMobile: boolean; onCloseMobile: () => void; }

const NAV_ITEMS = [
  { label: "Trang chủ", href: "/", icon: "home" as const },
  { label: "Hình học 3D", href: "/studio-3d", icon: "box" as const },
  { label: "Đại số", href: "/hang-dang-thuc", icon: "percent" as const },
  { label: "Tin học", href: "/tin-hoc", icon: "terminal" as const, disabled: true },
  { label: "Tài nguyên", href: "/tai-nguyen", icon: "folder" as const, disabled: true },
];

export default function Sidebar({ isOpenMobile, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const navContent = (
    <div className="flex h-full flex-col justify-between bg-neutral-50/70 px-3 py-4">
      <div className="space-y-1">
        <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Không gian làm việc</div>
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          const content = <><Icon name={item.icon} className={`h-4 w-4 ${active ? "text-teal-600" : "text-neutral-500"}`} /><span>{item.label}</span>{item.disabled && <span className="ml-auto text-[10px] text-neutral-400">Sắp có</span>}</>;
          return item.disabled ? (
            <div key={item.href} aria-disabled="true" className="flex cursor-not-allowed items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-neutral-400">{content}</div>
          ) : (
            <Link key={item.href} href={item.href} onClick={onCloseMobile} className={`flex items-center gap-2.5 rounded-md border px-2.5 py-2 text-sm font-medium transition-colors ${active ? "border-neutral-200 bg-white text-neutral-950 shadow-sm" : "border-transparent text-neutral-600 hover:bg-neutral-200/50 hover:text-neutral-900"}`}>{content}</Link>
          );
        })}
      </div>
      <div className="space-y-2 border-t border-neutral-200 pt-4">
        <div className="flex items-center gap-2.5 px-2.5 py-2 text-sm text-neutral-400"><Icon name="settings" className="h-4 w-4" /><span>Cài đặt</span><span className="ml-auto text-[10px]">Sắp có</span></div>
        <div className="px-2.5 text-[11px] text-neutral-400">Không gian học tập số · v1.4</div>
      </div>
    </div>
  );

  return <>
    <aside className="hidden min-h-[calc(100vh-3.5rem)] w-56 shrink-0 border-r border-neutral-200 bg-neutral-50/50 lg:block">{navContent}</aside>
    {isOpenMobile && <div className="fixed inset-0 z-40 flex lg:hidden">
      <button className="fixed inset-0 bg-neutral-900/30 backdrop-blur-[2px]" onClick={onCloseMobile} aria-label="Đóng menu" />
      <div className="relative z-50 flex h-full w-64 max-w-xs flex-col border-r border-neutral-200 bg-white">
        <div className="flex h-14 items-center justify-between border-b border-neutral-200 px-4"><span className="text-sm font-semibold text-neutral-900">Điều hướng</span><button onClick={onCloseMobile} className="p-1 text-neutral-500 hover:text-neutral-900" aria-label="Đóng"><Icon name="close" className="h-4 w-4" /></button></div>
        <div className="flex-1 overflow-y-auto">{navContent}</div>
      </div>
    </div>}
  </>;
}
