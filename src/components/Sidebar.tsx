"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

interface SidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

type FontScale = "compact" | "normal" | "large";

const NAV_ITEMS = [
  { label: "Trang chủ", href: "/", icon: "home" as const },
  { label: "Hình học 3D", href: "/studio-3d", icon: "box" as const },
  { label: "Đại số", href: "/hang-dang-thuc", icon: "percent" as const },
  { label: "Bảng trắng", href: "/whiteboard", icon: "layers" as const },
  { label: "Dao động điều hòa", href: "/dao-dong-dieu-hoa", icon: "box" as const },
  { label: "Đề thi HKI – Tin 10", href: "/de-thi-hk1-khoi-10", icon: "file-text" as const },
  { label: "Tin học", href: "/tin-hoc", icon: "terminal" as const, disabled: true },
  { label: "Tài nguyên", href: "/tai-nguyen", icon: "folder" as const, disabled: true },
];

const FONT_SCALES: { value: FontScale; label: string; description: string; size: string }[] = [
  { value: "compact", label: "Nhỏ", description: "Gọn gàng, nhiều nội dung hơn", size: "14px" },
  { value: "normal", label: "Tiêu chuẩn", description: "Cân bằng, dễ đọc", size: "16px" },
  { value: "large", label: "Lớn", description: "Ưu tiên khả năng đọc", size: "18px" },
];

export default function Sidebar({ isOpenMobile, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fontScale, setFontScale] = useState<FontScale>("normal");
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const savedScale = window.localStorage.getItem("dmn-font-scale") as FontScale | null;
    const savedMotion = window.localStorage.getItem("dmn-reduce-motion");
    const frame = window.requestAnimationFrame(() => {
      if (savedScale && FONT_SCALES.some((item) => item.value === savedScale)) setFontScale(savedScale);
      if (savedMotion !== null) setReduceMotion(savedMotion === "true");
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SCALES.find((item) => item.value === fontScale)?.size ?? "16px";
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
  }, [fontScale, reduceMotion]);

  useEffect(() => {
    if (!settingsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSettingsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [settingsOpen]);

  const changeFontScale = (value: FontScale) => {
    setFontScale(value);
    window.localStorage.setItem("dmn-font-scale", value);
  };

  const changeMotion = (enabled: boolean) => {
    setReduceMotion(enabled);
    window.localStorage.setItem("dmn-reduce-motion", String(enabled));
  };

  const navContent = (
    <div className="flex h-full min-h-0 flex-col bg-neutral-50/70 px-3 py-4">
      <div className="min-h-0 flex-1">
        <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
          Không gian làm việc
        </div>
        <nav aria-label="Điều hướng chính" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            const itemContent = (
              <>
                <Icon name={item.icon} className={`h-4 w-4 shrink-0 ${active ? "text-teal-600" : "text-neutral-500"}`} />
                <span>{item.label}</span>
                {item.disabled && <span className="ml-auto text-[10px] text-neutral-400">Sắp có</span>}
              </>
            );

            return item.disabled ? (
              <div key={item.href} aria-disabled="true" className="flex cursor-not-allowed items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-medium text-neutral-400">
                {itemContent}
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2.5 text-sm font-medium transition-colors ${active
                  ? "border-neutral-200 bg-white text-neutral-950 shadow-sm"
                  : "border-transparent text-neutral-600 hover:border-neutral-200/70 hover:bg-white/80 hover:text-neutral-900"}`}
              >
                {itemContent}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto shrink-0 border-t border-neutral-200 pt-3">
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="group flex w-full items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2.5 text-left text-sm font-medium text-neutral-600 transition-colors hover:border-neutral-200 hover:bg-white hover:text-neutral-950"
          aria-haspopup="dialog"
          aria-expanded={settingsOpen}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-200/70 text-neutral-600 transition-colors group-hover:bg-teal-50 group-hover:text-teal-700">
            <Icon name="settings" className="h-4 w-4" />
          </span>
          <span>Cài đặt</span>
          <span className="ml-auto text-xs text-neutral-400">›</span>
        </button>
        <div className="px-2.5 pt-2 text-[10px] leading-4 text-neutral-400">
          DMN Learning Lab <span className="px-1">·</span> v1.5
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 self-start overflow-hidden border-r border-neutral-200 bg-neutral-50/50 lg:block">
        {navContent}
      </aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-neutral-900/30 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-label="Đóng menu"
          />
          <div className="relative z-50 flex h-full w-64 max-w-xs flex-col border-r border-neutral-200 bg-white shadow-xl">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-neutral-200 px-4">
              <span className="text-sm font-semibold text-neutral-900">Điều hướng</span>
              <button onClick={onCloseMobile} className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900" aria-label="Đóng">
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{navContent}</div>
          </div>
        </div>
      )}

      {settingsOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-neutral-950/35 p-4 backdrop-blur-[3px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSettingsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="dmn-settings-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-neutral-100 px-6 py-5">
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
                  <Icon name="settings" className="h-3.5 w-3.5" />
                  Tùy chỉnh không gian
                </div>
                <h2 id="dmn-settings-title" className="text-xl font-semibold tracking-tight text-neutral-950">Cài đặt</h2>
                <p className="mt-1 text-sm text-neutral-500">Điều chỉnh trải nghiệm học tập theo cách bạn muốn.</p>
              </div>
              <button onClick={() => setSettingsOpen(false)} className="rounded-lg p-2 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800" aria-label="Đóng cài đặt">
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6 px-6 py-5">
              <div>
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-neutral-900">Kích thước chữ</h3>
                  <p className="mt-0.5 text-xs text-neutral-500">Áp dụng cho toàn bộ giao diện và được lưu trên thiết bị này.</p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {FONT_SCALES.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => changeFontScale(item.value)}
                      aria-pressed={fontScale === item.value}
                      className={`rounded-xl border p-3 text-left transition-colors ${fontScale === item.value
                        ? "border-teal-600 bg-teal-50 ring-1 ring-teal-600/15"
                        : "border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50"}`}
                    >
                      <span className="block text-lg font-semibold text-neutral-900" style={{ fontSize: item.size }}>Aa</span>
                      <span className="mt-1 block text-xs font-semibold text-neutral-800">{item.label}</span>
                      <span className="mt-1 block text-[10px] leading-4 text-neutral-500">{item.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-neutral-200 p-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-neutral-900">Giảm chuyển động</h3>
                  <p className="mt-1 text-xs leading-5 text-neutral-500">Hạn chế hiệu ứng chuyển cảnh và hoạt ảnh để giao diện nhẹ nhàng hơn.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={reduceMotion}
                  onClick={() => changeMotion(!reduceMotion)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${reduceMotion ? "bg-teal-600" : "bg-neutral-300"}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${reduceMotion ? "translate-x-[22px]" : "translate-x-0.5"}`} />
                </button>
              </div>

              <div className="rounded-xl bg-neutral-50 px-4 py-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-neutral-600">Ứng dụng</span>
                  <span className="font-semibold text-neutral-800">DMN Learning Lab</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-neutral-500">Phiên bản</span>
                  <span className="font-mono text-neutral-600">1.5.0</span>
                </div>
                <p className="mt-2 text-[11px] leading-4 text-neutral-400">Các tùy chỉnh được lưu cục bộ trên trình duyệt, không cần đăng nhập.</p>
              </div>
            </div>

            <div className="flex justify-end border-t border-neutral-100 bg-neutral-50/70 px-6 py-4">
              <button onClick={() => setSettingsOpen(false)} className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-700">
                Hoàn tất
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
