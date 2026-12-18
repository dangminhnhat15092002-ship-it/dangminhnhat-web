import Link from "next/link";
import Studio3DWorkspace from "@/features/studio-3d/Studio3DWorkspace";

export default function Studio3DPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="h-14 px-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm font-bold text-blue-400 hover:underline">
            dangminhnhat.io.vn
          </Link>
          <span className="text-slate-600">/</span>
          <h1 className="text-sm font-semibold">Tạo hình trên hệ trục 3D (Tin học 9)</h1>
        </div>
        <span className="text-xs text-slate-400">Kéo thả • Xoay trục • Mặt phẳng tọa độ</span>
      </header>
      <Studio3DWorkspace />
    </main>
  );
}