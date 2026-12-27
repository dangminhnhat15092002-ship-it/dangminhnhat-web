"use client";

import { useMemo, useState } from "react";
import { CATEGORIES, TOOLS_DATA } from "@/data/tools";
import ToolCard from "@/components/ToolCard";
import { useToolSearch } from "@/components/AppShell";

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<string>("Tất cả");
  const searchQuery = useToolSearch();

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("vi");
    return TOOLS_DATA.filter((tool) => {
      const matchesCategory = activeCategory === "Tất cả" || tool.category === activeCategory;
      const searchable = `${tool.title} ${tool.description} ${tool.category}`.toLocaleLowerCase("vi");
      return matchesCategory && (!query || searchable.includes(query));
    });
  }, [activeCategory, searchQuery]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Công cụ học tập &amp; Không gian tương tác</h1>
        <p className="mt-1 text-sm text-neutral-500">Chọn một mô hình bên dưới để bắt đầu thực hành trực tiếp trên trình duyệt.</p>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-1.5 border-b border-neutral-200 pb-4">
        {CATEGORIES.map((category) => {
          const selected = activeCategory === category;
          return <button key={category} onClick={() => setActiveCategory(category)} aria-pressed={selected} className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${selected ? "bg-neutral-900 text-white" : "border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-900"}`}>{category}</button>;
        })}
      </div>

      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredTools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
        </div>
      ) : (
        <div className="rounded-lg border border-neutral-200 bg-white p-12 text-center">
          <p className="text-sm font-medium text-neutral-700">Không tìm thấy công cụ phù hợp</p>
          <p className="mt-1 text-xs text-neutral-400">Thử từ khóa khác hoặc chọn một danh mục khác.</p>
        </div>
      )}

      <footer className="mt-12 flex items-center justify-between border-t border-neutral-200 pt-5">
        <p className="text-xs text-neutral-400">Không gian học tập số · DMN Learning Lab</p>
        <img src="/images/dmn-full.svg" alt="DMN — dangminhnhat.io.vn" className="h-14 w-14 object-contain" />
      </footer>
    </div>
  );
}
