"use client";
import Link from "next/link";
import WhiteboardIcon from "./WhiteboardIcon";
import type { GridStyle } from "@/types/whiteboard";
interface Props {
  title:string; setTitle:(v:string)=>void; canUndo:boolean; canRedo:boolean; onUndo:()=>void; onRedo:()=>void;
  zoom:number; onZoomIn:()=>void; onZoomOut:()=>void; onResetZoom:()=>void; gridStyle:GridStyle;
  onToggleGrid:()=>void; onExportPNG:()=>void; onClearCanvas:()=>void;
}
export default function TopBar(p:Props) {
 return <header className="pointer-events-none fixed inset-x-3 top-3 z-30 flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
  <div className="pointer-events-auto flex min-w-0 items-center gap-2 rounded-xl border border-slate-200/80 bg-white/95 px-2.5 py-2 shadow-sm backdrop-blur-md sm:px-3">
   <Link href="/" title="Về trang chủ" aria-label="Về trang chủ" className="rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"><WhiteboardIcon name="arrow-left" className="h-4 w-4"/></Link>
   <span className="h-4 w-px bg-slate-200"/>
   <input value={p.title} onChange={e=>p.setTitle(e.target.value)} aria-label="Tên bảng trắng" className="w-32 rounded bg-transparent px-1.5 py-0.5 text-sm font-medium text-slate-800 outline-none focus:ring-2 focus:ring-blue-500/20 sm:w-56" placeholder="Tên bảng trắng..."/>
  </div>
  <div className="pointer-events-auto flex max-w-[calc(100vw-12rem)] items-center gap-0.5 overflow-x-auto rounded-xl border border-slate-200/80 bg-white/95 px-1.5 py-1.5 shadow-sm backdrop-blur-md sm:gap-1 sm:px-2.5">
   <button onClick={p.onUndo} disabled={!p.canUndo} title="Hoàn tác (Ctrl+Z)" className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-30"><WhiteboardIcon name="undo" className="h-4 w-4"/></button>
   <button onClick={p.onRedo} disabled={!p.canRedo} title="Làm lại (Ctrl+Y)" className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-30"><WhiteboardIcon name="redo" className="h-4 w-4"/></button>
   <span className="mx-1 h-4 w-px bg-slate-200"/>
   <button onClick={p.onZoomOut} title="Thu nhỏ" className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100"><WhiteboardIcon name="zoom-out" className="h-4 w-4"/></button>
   <button onClick={p.onResetZoom} title="Đặt lại 100%" className="min-w-11 rounded-md px-1.5 py-1 text-center text-xs font-medium text-slate-700 hover:bg-slate-100">{Math.round(p.zoom*100)}%</button>
   <button onClick={p.onZoomIn} title="Phóng to" className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100"><WhiteboardIcon name="zoom-in" className="h-4 w-4"/></button>
   <span className="mx-1 hidden h-4 w-px bg-slate-200 sm:block"/>
   <button onClick={p.onToggleGrid} title="Đổi kiểu nền lưới" className={`hidden rounded-lg p-1.5 transition-colors sm:flex ${p.gridStyle!=="none"?"bg-blue-50 text-blue-600":"text-slate-700 hover:bg-slate-100"}`}><WhiteboardIcon name="grid" className="h-4 w-4"/></button>
   <button onClick={p.onClearCanvas} title="Xóa toàn bộ bảng" className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"><WhiteboardIcon name="trash" className="h-4 w-4"/></button>
   <button onClick={p.onExportPNG} className="ml-1 flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0f172a] px-2.5 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800"><WhiteboardIcon name="download" className="h-3.5 w-3.5"/><span className="hidden md:inline">Xuất PNG</span></button>
  </div>
 </header>;
}
