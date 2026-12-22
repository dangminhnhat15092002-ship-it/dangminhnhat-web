import Link from "next/link";
import GeometryStudio from "@/features/studio-3d/GeometryStudio";

export default function Studio3DPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-slate-900 px-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm font-bold text-blue-400 hover:underline">
            dangminhnhat.io.vn
          </Link>
          <span className="text-slate-600">/</span>
          <h1 className="text-sm font-semibold">Phòng dựng hình học không gian 3D</h1>
        </div>
        <span className="hidden text-xs text-slate-400 sm:block">Tọa độ tự do · Độ dài cạnh · Xoay không gian</span>
      </header>
      <GeometryStudio />
    </main>
  );
}
