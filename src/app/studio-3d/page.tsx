import Link from "next/link";
import GeometryLab from "@/features/studio-3d/GeometryLab";

export default function Studio3DPage() {
  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="flex h-14 items-center justify-between border-b border-[#27272a] bg-[#09090b] px-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm font-semibold tracking-tight text-zinc-100 hover:text-white">
            dangminhnhat.io.vn
          </Link>
          <span className="text-zinc-700">/</span>
          <h1 className="text-sm font-medium text-zinc-300">Geometry Studio</h1>
        </div>
        <span className="hidden font-mono text-[10px] uppercase tracking-wider text-zinc-500 sm:block">Interactive 2D / 3D workspace</span>
      </header>
      <GeometryLab />
    </main>
  );
}
