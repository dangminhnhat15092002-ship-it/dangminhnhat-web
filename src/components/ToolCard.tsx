import Link from "next/link";
import type { ToolItem } from "@/data/tools";
import Icon from "./Icon";

export default function ToolCard({ tool }: { tool: ToolItem }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-all duration-200 hover:border-neutral-400 hover:shadow-sm">
      <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden border-b border-neutral-200 bg-neutral-50">
        <span className="absolute left-3 top-3 z-10 rounded border border-neutral-200 bg-white/95 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-700">{tool.category}</span>
        {tool.previewType === "image" && tool.previewSrc ? (
          <img src={tool.previewSrc} alt={tool.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] bg-[length:16px_16px] p-6 text-center">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-400 shadow-sm"><Icon name="layers" className="h-5 w-5" /></div>
            <span className="text-xs font-medium text-neutral-500">Khu vực xem trước của công cụ</span>
            <span className="mt-0.5 text-[11px] text-neutral-400">Tỷ lệ 16:9 · Có thể bổ sung ảnh mô phỏng</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="mb-1.5 text-base font-semibold tracking-tight text-neutral-900 transition-colors group-hover:text-teal-700">{tool.title}</h2>
        <p className="mb-5 flex-1 text-sm leading-relaxed text-neutral-600">{tool.description}</p>
        <div className="flex items-center justify-between gap-3 border-t border-neutral-100 pt-3.5">
          <span className="text-xs text-neutral-400">{tool.updatedAt}</span>
          <Link href={tool.href} className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800"><span>{tool.actionLabel}</span><Icon name="arrow" className="h-3.5 w-3.5" /></Link>
        </div>
      </div>
    </article>
  );
}
