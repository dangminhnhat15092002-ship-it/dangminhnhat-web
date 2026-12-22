"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const identities = [
  { name: "Bình phương của một tổng", formula: "(a + b)² = a² + 2ab + b²", cue: "Tổng bình phương: bình phương số đầu + hai lần tích hai số + bình phương số sau.", example: "(x + 3)² = x² + 6x + 9", trap: "Không được quên hệ số 2 ở giữa." },
  { name: "Bình phương của một hiệu", formula: "(a − b)² = a² − 2ab + b²", cue: "Giống bình phương tổng, chỉ đổi dấu hạng tử ở giữa thành dấu trừ.", example: "(x − 4)² = x² − 8x + 16", trap: "Hạng tử cuối vẫn là b² nên luôn không âm." },
  { name: "Hiệu hai bình phương", formula: "a² − b² = (a − b)(a + b)", cue: "Hai bình phương trừ nhau thì tách thành hiệu nhân tổng.", example: "x² − 25 = (x − 5)(x + 5)", trap: "Chỉ áp dụng trực tiếp khi giữa hai bình phương là dấu trừ." },
  { name: "Lập phương của một tổng", formula: "(a + b)³ = a³ + 3a²b + 3ab² + b³", cue: "Hệ số 1 – 3 – 3 – 1; số mũ của a giảm dần, của b tăng dần.", example: "(x + 2)³ = x³ + 6x² + 12x + 8", trap: "Hai hạng tử giữa đều có hệ số 3." },
  { name: "Lập phương của một hiệu", formula: "(a − b)³ = a³ − 3a²b + 3ab² − b³", cue: "Hệ số 1 – 3 – 3 – 1, dấu xen kẽ: cộng, trừ, cộng, trừ.", example: "(x − 2)³ = x³ − 6x² + 12x − 8", trap: "Hạng tử thứ ba mang dấu cộng." },
  { name: "Tổng hai lập phương", formula: "a³ + b³ = (a + b)(a² − ab + b²)", cue: "Ngoài cùng cùng dấu với đề; trong ngoặc giữa đổi dấu.", example: "x³ + 8 = (x + 2)(x² − 2x + 4)", trap: "Trong ngoặc bậc hai là dấu trừ ở giữa." },
  { name: "Hiệu hai lập phương", formula: "a³ − b³ = (a − b)(a² + ab + b²)", cue: "Ngoài cùng cùng dấu với đề; trong ngoặc giữa đổi dấu.", example: "x³ − 27 = (x − 3)(x² + 3x + 9)", trap: "Trong ngoặc bậc hai là dấu cộng ở giữa." },
];

const questions = [
  { q: "Khai triển (x + 5)² được kết quả nào?", choices: ["x² + 25", "x² + 10x + 25", "x² + 5x + 25", "x² − 10x + 25"], answer: 1, explain: "Dùng (a+b)² = a² + 2ab + b². Với a=x, b=5 ta có x² + 10x + 25." },
  { q: "Biểu thức x² − 49 phân tích thành nhân tử là…", choices: ["(x − 7)²", "(x + 7)²", "(x − 7)(x + 7)", "x(x − 49)"], answer: 2, explain: "49 = 7², nên x² − 7² = (x−7)(x+7)." },
  { q: "(a − b)² có hạng tử ở giữa là…", choices: ["+2ab", "−2ab", "−ab", "+ab"], answer: 1, explain: "Bình phương hiệu có hạng tử giữa là −2ab; hạng tử cuối vẫn là +b²." },
  { q: "Phân tích x³ + 8 thành nhân tử.", choices: ["(x+2)(x²+2x+4)", "(x−2)(x²−2x+4)", "(x+2)(x²−2x+4)", "(x−2)(x²+2x+4)"], answer: 2, explain: "x³+2³ = (x+2)(x²−2x+4): ngoài cùng cùng dấu, trong ngoặc giữa đổi dấu." },
  { q: "Khai triển (m − 2)³ có hạng tử thứ ba là…", choices: ["−12m", "+12m", "−6m", "+6m"], answer: 1, explain: "Theo công thức a³−3a²b+3ab²−b³, hạng tử thứ ba là +3·m·2² = +12m." },
  { q: "Công thức nào đúng?", choices: ["a³−b³=(a−b)(a²−ab+b²)", "a³+b³=(a−b)(a²+ab+b²)", "a³−b³=(a−b)(a²+ab+b²)", "a³+b³=(a+b)(a²+ab+b²)"], answer: 2, explain: "Hiệu hai lập phương: (a−b)(a²+ab+b²)." },
];

function AreaModel({ a, b }: { a: number; b: number }) {
  const scale = 22;
  const x0 = 26;
  const y0 = 26;
  const aw = a * scale;
  const bw = b * scale;
  const total = aw + bw;
  return (
    <svg viewBox="0 0 440 310" role="img" aria-label="Mô hình diện tích hình vuông cạnh a cộng b được chia thành bốn phần" className="w-full">
      <rect x={x0} y={y0} width={total} height={total} rx="3" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2"/>
      <rect x={x0} y={y0} width={aw} height={aw} fill="#60a5fa" stroke="#fff" strokeWidth="2"/>
      <rect x={x0 + aw} y={y0} width={bw} height={aw} fill="#fbbf24" stroke="#fff" strokeWidth="2"/>
      <rect x={x0} y={y0 + aw} width={aw} height={bw} fill="#f59e0b" stroke="#fff" strokeWidth="2"/>
      <rect x={x0 + aw} y={y0 + aw} width={bw} height={bw} fill="#34d399" stroke="#fff" strokeWidth="2"/>
      <g fontSize="13" fontWeight="700" textAnchor="middle" fill="#0f172a">
        <text x={x0 + aw / 2} y={y0 + aw / 2 + 4}>a²</text>
        <text x={x0 + aw + bw / 2} y={y0 + aw / 2 + 4}>ab</text>
        <text x={x0 + aw / 2} y={y0 + aw + bw / 2 + 4}>ab</text>
        <text x={x0 + aw + bw / 2} y={y0 + aw + bw / 2 + 4}>b²</text>
      </g>
      <g fontSize="12" fontWeight="700" fill="currentColor">
        <text x={x0 + aw / 2} y={y0 + total + 22} textAnchor="middle">a = {a}</text>
        <text x={x0 + aw + bw / 2} y={y0 + total + 22} textAnchor="middle">b = {b}</text>
        <text x={x0 - 9} y={y0 + aw / 2} textAnchor="end">a</text>
        <text x={x0 - 9} y={y0 + aw + bw / 2} textAnchor="end">b</text>
        <text x={x0 + total / 2} y={y0 - 9} textAnchor="middle">Cạnh = a + b = {a + b}</text>
      </g>
      <path d={`M ${x0} ${y0 + total + 7} v 5 h ${total} v -5`} fill="none" stroke="currentColor" opacity=".5"/>
    </svg>
  );
}

export default function HangDangThucLearning() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(2);
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<"learn" | "practice" | "remember">("learn");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [flash, setFlash] = useState(0);
  const score = useMemo(() => questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0), [answers]);
  const selected = identities[active];

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" className="font-bold text-indigo-700 hover:text-indigo-900">dangminhnhat.io.vn</Link>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-600">Học hằng đẳng thức</span>
          </div>
          <Link href="/" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">← Trang chủ</Link>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl"/>
        <div className="relative mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[1.15fr_.85fr] md:items-center md:py-16">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-100">✦ PHÒNG HỌC TOÁN TƯƠNG TÁC · ĐẠI SỐ</div>
            <h1 className="max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">Hằng đẳng thức<br/><span className="text-cyan-300">không còn khó nhớ</span></h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-indigo-100">Khám phá công thức bằng hình ảnh, tự tay thay đổi mô hình, luyện tập có lời giải và ghi nhớ bằng những mẹo ngắn gọn.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => {setMode("learn"); document.getElementById("lesson")?.scrollIntoView({behavior:"smooth"});}} className="rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-indigo-950 shadow-lg shadow-cyan-950/20 transition hover:-translate-y-0.5 hover:bg-cyan-200">Bắt đầu khám phá →</button>
              <button onClick={() => {setMode("practice"); document.getElementById("lesson")?.scrollIntoView({behavior:"smooth"});}} className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15">Thử sức ngay</button>
            </div>
            <div className="mt-8 flex flex-wrap gap-5 text-xs text-indigo-200"><span>✓ 7 công thức trọng tâm</span><span>✓ Mô hình trực quan</span><span>✓ Bài tập có giải thích</span></div>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between text-xs text-indigo-100"><span>KHÁM PHÁ CÔNG THỨC</span><span className="rounded-full bg-emerald-300/15 px-2 py-1 text-emerald-200">Mô hình mẫu</span></div>
            <div className="rounded-2xl bg-white p-3 text-slate-900">
              <AreaModel a={4} b={2}/>
              <div className="text-center text-lg font-black text-indigo-800">(a + b)² = a² + 2ab + b²</div>
              <p className="mt-1 text-center text-xs text-slate-500">Một hình vuông lớn được ghép từ 4 mảnh diện tích.</p>
            </div>
          </div>
        </div>
      </section>

      <nav className="sticky top-14 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3">
          {([{id:"learn",label:"Khám phá"}, {id:"practice",label:"Luyện tập"}, {id:"remember",label:"Mẹo ghi nhớ"}] as const).map(item => (
            <button key={item.id} onClick={() => {setMode(item.id); document.getElementById("lesson")?.scrollIntoView({behavior:"smooth"});}} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${mode===item.id ? "bg-indigo-700 text-white shadow" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{item.label}</button>
          ))}
        </div>
      </nav>

      <section id="lesson" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-10 sm:px-6">
        {mode === "learn" && <div className="space-y-8">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-indigo-600">Bước 1 · Hiểu trước khi học thuộc</p><h2 className="mt-2 text-3xl font-black tracking-tight">Khám phá 7 hằng đẳng thức</h2><p className="mt-2 max-w-2xl text-slate-600">Chọn một công thức để xem cách đọc, ví dụ và lỗi thường gặp. Bắt đầu với mô hình diện tích của bình phương một tổng.</p></div>
          <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
            <aside className="space-y-2">
              {identities.map((item,i)=><button key={item.name} onClick={()=>setActive(i)} className={`w-full rounded-xl border p-3 text-left transition ${active===i?"border-indigo-500 bg-indigo-50 shadow-sm":"border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50"}`}><span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Công thức {i+1}</span><span className="mt-1 block text-sm font-bold text-slate-800">{item.name}</span><span className="mt-1 block text-sm font-semibold text-indigo-700">{item.formula}</span></button>)}
            </aside>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="text-xs font-bold uppercase tracking-widest text-indigo-600">Công thức số {active+1}</span><h3 className="mt-1 text-2xl font-black">{selected.name}</h3></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Cần nắm vững</span></div>
              <div className="my-5 rounded-2xl bg-indigo-50 px-4 py-6 text-center"><div className="text-2xl font-black tracking-wide text-indigo-900 sm:text-3xl">{selected.formula}</div></div>
              <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><div className="text-xs font-bold uppercase text-slate-500">Cách hiểu</div><p className="mt-2 text-sm leading-6 text-slate-700">{selected.cue}</p></div><div className="rounded-xl bg-amber-50 p-4"><div className="text-xs font-bold uppercase text-amber-700">Ví dụ nhanh</div><p className="mt-2 text-lg font-black text-slate-800">{selected.example}</p></div></div>
              <div className="mt-3 rounded-xl border border-rose-100 bg-rose-50 p-4"><span className="text-xs font-bold uppercase text-rose-700">⚠ Dễ nhầm</span><p className="mt-1 text-sm text-rose-900">{selected.trap}</p></div>
              {active === 0 ? <div className="mt-6 border-t border-slate-100 pt-5"><h4 className="font-bold">Thử thay đổi kích thước mô hình</h4><p className="mt-1 text-sm text-slate-500">Kéo thanh a và b để thấy tổng diện tích thay đổi. Các mảnh ghép luôn cộng lại thành hình vuông lớn.</p><div className="mt-4 grid gap-5 md:grid-cols-[1fr_1.2fr] md:items-center"><div className="space-y-4"><label className="block text-sm font-semibold">Giá trị a: {a}<input aria-label="Giá trị a" type="range" min="1" max="8" value={a} onChange={e=>setA(Number(e.target.value))} className="mt-2 w-full accent-indigo-600"/></label><label className="block text-sm font-semibold">Giá trị b: {b}<input aria-label="Giá trị b" type="range" min="1" max="8" value={b} onChange={e=>setB(Number(e.target.value))} className="mt-2 w-full accent-amber-500"/></label><div className="rounded-xl bg-slate-900 p-4 text-white"><p className="text-xs text-slate-300">Tổng diện tích</p><p className="mt-1 text-2xl font-black">{(a+b)**2} = {a*a} + {2*a*b} + {b*b}</p><p className="mt-1 text-xs text-slate-300">a² + 2ab + b²</p></div></div><div className="rounded-xl bg-slate-50 p-2"><AreaModel a={a} b={b}/></div></div></div> : <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50 p-4"><p className="text-sm font-bold text-indigo-900">Gợi ý học:</p><p className="mt-1 text-sm leading-6 text-indigo-900">Hãy đọc công thức thành tiếng, chỉ ra từng hạng tử và tự thay một ví dụ khác. Sau đó chuyển sang phần luyện tập để kiểm tra khả năng vận dụng.</p></div>}
            </div>
          </div>
        </div>}

        {mode === "practice" && <div className="space-y-6">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-indigo-600">Bước 2 · Kiểm tra mức độ hiểu</p><h2 className="mt-2 text-3xl font-black">Thử thách 6 câu hỏi</h2><p className="mt-2 text-slate-600">Chọn đáp án cho từng câu, sau đó bấm chấm điểm để xem kết quả và lời giải.</p></div>
          {questions.map((q,i)=><div key={q.q} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-wide text-indigo-600">Câu {i+1} / 6</span>{submitted && <span className={`text-xs font-bold ${answers[i]===q.answer?"text-emerald-700":"text-rose-700"}`}>{answers[i]===q.answer?"Chính xác":"Chưa đúng"}</span>}</div><h3 className="mt-2 text-lg font-bold">{q.q}</h3><div className="mt-4 grid gap-2 sm:grid-cols-2">{q.choices.map((choice,j)=><button key={choice} disabled={submitted} onClick={()=>setAnswers(old=>({...old,[i]:j}))} className={`rounded-xl border p-3 text-left text-sm font-medium transition ${submitted&&j===q.answer?"border-emerald-400 bg-emerald-50 text-emerald-900":answers[i]===j?"border-indigo-500 bg-indigo-50 text-indigo-900":"border-slate-200 hover:border-indigo-300 hover:bg-slate-50"}`}>{String.fromCharCode(65+j)}. {choice}</button>)}</div>{submitted&&<p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700"><strong>Giải thích:</strong> {q.explain}</p>}</div>)}
          <div className="flex flex-wrap items-center gap-3"><button onClick={()=>setSubmitted(true)} disabled={Object.keys(answers).length!==questions.length||submitted} className="rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-40">Chấm điểm</button><button onClick={()=>{setAnswers({});setSubmitted(false);}} className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Làm lại</button>{submitted&&<span className="font-bold text-indigo-800">Kết quả: {score}/6 câu đúng</span>}</div>
        </div>}

        {mode === "remember" && <div className="space-y-7">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-indigo-600">Bước 3 · Ghi nhớ lâu hơn</p><h2 className="mt-2 text-3xl font-black">Mẹo nhớ công thức</h2><p className="mt-2 text-slate-600">Đừng học từng chữ rời rạc. Hãy nhớ quy luật dấu, hệ số và cấu trúc của từng nhóm.</p></div>
          <div className="grid gap-4 md:grid-cols-2">{[{t:"Bình phương tổng / hiệu",d:"Đầu bình – giữa gấp đôi – cuối bình. Chỉ dấu ở giữa thay đổi theo tổng hay hiệu.",f:"a² ± 2ab + b²"},{t:"Hiệu hai bình phương",d:"Thấy hai bình phương có dấu trừ: tách thành hai ngoặc, một hiệu và một tổng.",f:"(a − b)(a + b)"},{t:"Lập phương",d:"Nhớ dãy hệ số 1 – 3 – 3 – 1. Số mũ của a đi xuống, số mũ của b đi lên.",f:"a³ ± 3a²b + 3ab² ± b³"},{t:"Tổng / hiệu hai lập phương",d:"Ngoặc đầu giữ dấu; ngoặc sau đổi dấu ở hạng tử giữa. Nhớ câu: cùng ngoài, khác trong.",f:"(a ± b)(a² ∓ ab + b²)"}].map((x,i)=><div key={x.t} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="text-xs font-bold uppercase text-indigo-600">Mẹo {i+1}</span><h3 className="mt-2 text-lg font-black">{x.t}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{x.d}</p><div className="mt-4 rounded-xl bg-indigo-50 p-3 text-center font-black text-indigo-900">{x.f}</div></div>)}</div>
          <div className="rounded-2xl bg-slate-900 p-6 text-white"><div className="text-xs font-bold uppercase tracking-widest text-cyan-300">Thẻ ghi nhớ nhanh</div><p className="mt-2 text-sm text-slate-300">Tự đọc công thức trước khi lật thẻ để kiểm tra trí nhớ.</p><div className="mt-4 rounded-xl bg-white p-6 text-center text-slate-900"><div className="text-xs font-bold uppercase text-slate-400">Thẻ {flash+1} / 7</div><div className="my-5 text-2xl font-black">{identities[flash].formula}</div><p className="text-sm text-slate-600">{identities[flash].cue}</p><div className="mt-5 flex justify-center gap-2"><button onClick={()=>setFlash((flash+6)%7)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold">← Trước</button><button onClick={()=>setFlash((flash+1)%7)} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-bold text-white">Thẻ tiếp →</button></div></div></div>
        </div>}
      </section>

      <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500"><span>Phòng học Toán tương tác · Học hiểu bản chất, nhớ công thức, vận dụng linh hoạt.</span><Link href="/" className="font-bold text-indigo-700 hover:underline">Quay về trang chủ ↑</Link></div></footer>
    </main>
  );
}
