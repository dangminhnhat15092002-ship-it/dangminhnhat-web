import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
            dangminhnhat.io.vn
          </span>
          <h1 className="text-2xl font-bold mt-1">
            Cổng học liệu & Công cụ trực quan Tin học
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Các công cụ tương tác phục vụ giảng dạy và thực hành trực quan trên trình duyệt.
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/studio-3d"
            className="block p-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 transition"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base text-blue-300">
                1. Phòng dựng hình học không gian 3D
              </h2>
              <span className="text-xs bg-blue-600/20 text-blue-300 px-2.5 py-1 rounded-full">
                Mở công cụ →
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              Dựng tứ diện, hình chóp, lăng trụ, hình lập phương; thêm điểm, nhập tọa độ tự do, nối cạnh và thay đổi độ dài trực tiếp trong không gian 3D.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}