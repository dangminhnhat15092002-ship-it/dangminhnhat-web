import Link from "next/link";

const tools = [
  {
    href: "/studio-3d",
    number: "01",
    title: "Phòng dựng hình học không gian 3D",
    description:
      "Dựng tứ diện, hình chóp, lăng trụ, hình lập phương; thêm điểm, nhập tọa độ tự do, nối cạnh và thay đổi độ dài trực tiếp trong không gian 3D.",
    tag: "Không gian 3D",
    color: "blue",
  },
  {
    href: "/hang-dang-thuc",
    number: "02",
    title: "Phòng học hằng đẳng thức",
    description:
      "Khám phá 7 công thức bằng mô hình diện tích tương tác, học từng bước, luyện tập có lời giải và mẹo ghi nhớ lâu.",
    tag: "Toán học tương tác",
    color: "violet",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white sm:py-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-14 flex items-center gap-3">
          <img src="/images/dmn-mark.svg" alt="Biểu tượng DMN" className="h-12 w-12 rounded-xl bg-white p-1" />
          <div>
            <div className="text-sm font-extrabold tracking-[.16em] text-white">DANGMINHNHAT.IO.VN</div>
            <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[.22em] text-cyan-300">Learning lab</div>
          </div>
        </header>

        <section className="mb-12 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">
            Không gian học tập số
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Cổng học liệu &amp; Công cụ trực quan
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-400">
            Không gian học tập và khám phá kiến thức thông qua các công cụ trực quan,
            mô hình tương tác và hoạt động thực hành ngay trên trình duyệt.
          </p>
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          {tools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="group rounded-3xl border border-slate-800 bg-slate-900/80 p-6 transition duration-200 hover:-translate-y-1 hover:border-slate-600 hover:bg-slate-900 hover:shadow-2xl hover:shadow-black/20 sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-slate-500">{tool.number}</span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
                  {tool.tag}
                </span>
              </div>
              <div className={`mt-8 flex h-14 w-14 items-center justify-center rounded-2xl ${tool.color === "blue" ? "bg-blue-400/10 text-blue-300" : "bg-violet-400/10 text-violet-300"}`}>
                {tool.color === "blue" ? "◇" : "∑"}
              </div>
              <h2 className="mt-6 text-xl font-bold tracking-tight sm:text-2xl">{tool.title}</h2>
              <p className="mt-3 min-h-20 text-sm leading-6 text-slate-400">{tool.description}</p>
              <div className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-cyan-300 transition group-hover:gap-3">
                Mở phòng học <span aria-hidden="true">→</span>
              </div>
            </Link>
          ))}
        </div>

        <footer className="mt-16 flex flex-col items-center gap-4 border-t border-slate-800 pt-8 text-center">
          <img src="/images/dmn-full.svg" alt="DMN — dangminhnhat.io.vn" className="h-28 w-28 rounded-xl bg-white p-1" />
          <p className="text-xs text-slate-500">
            Công cụ học tập trực quan · Thiết kế ưu tiên dễ dùng, phản hồi nhanh và thân thiện.
          </p>
        </footer>
      </div>
    </main>
  );
}
