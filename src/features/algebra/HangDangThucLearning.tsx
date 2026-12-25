"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Quiz = {
  question: string;
  hint: string;
  options: string[];
  answer: number;
  explanation: string;
};

type Identity = {
  id: number;
  shortName: string;
  name: string;
  formula: string;
  type: "sum-sq" | "diff-sq" | "diff-two-sq" | "cubic";
  storyTitle: string;
  story: string;
  exampleTitle: string;
  steps: string[];
  result: string;
  memory: string;
  mistake: string;
  quiz: Quiz;
};

const identities: Identity[] = [
  {
    id: 1,
    shortName: "(a + b)²",
    name: "Bình phương của một tổng",
    formula: "(a + b)² = a² + 2ab + b²",
    type: "sum-sq",
    storyTitle: "Mở rộng sân vườn hình vuông",
    story: "Một sân hình vuông cạnh a được mở rộng thêm b mét ở cả chiều dài và chiều rộng. Diện tích mới gồm sân cũ a², hai dải chữ nhật ab và ô vuông nhỏ b² ở góc.",
    exampleTitle: "Tính nhanh 103² và khai triển (x + 4)²",
    steps: [
      "103² = (100 + 3)²",
      "= 100² + 2·100·3 + 3²",
      "= 10 000 + 600 + 9 = 10 609",
      "(x + 4)² = x² + 8x + 16",
    ],
    result: "10 609 và x² + 8x + 16",
    memory: "Bình phương số thứ nhất + hai lần tích hai số + bình phương số thứ hai.",
    mistake: "Quên hạng tử 2ab, chẳng hạn viết (x + 3)² = x² + 9.",
    quiz: {
      question: "Để hoàn thành hình vuông cạnh (x + 5), ngoài mảnh x² và hai mảnh 5x, cần thêm mảnh góc có diện tích bao nhiêu?",
      hint: "Mảnh góc là hình vuông nhỏ có cạnh bằng 5.",
      options: ["5", "10x", "25", "5x²"],
      answer: 2,
      explanation: "Mảnh góc có diện tích 5 × 5 = 25, chính là hạng tử b².",
    },
  },
  {
    id: 2,
    shortName: "(a − b)²",
    name: "Bình phương của một hiệu",
    formula: "(a − b)² = a² − 2ab + b²",
    type: "diff-sq",
    storyTitle: "Cắt bớt viền tấm kính vuông",
    story: "Khi bỏ đi hai dải hình chữ nhật rộng b trên tấm vuông cạnh a, phần góc b² bị tính trừ hai lần. Vì vậy cần cộng bù lại một lần để diện tích còn lại đúng bằng (a − b)².",
    exampleTitle: "Tính nhanh 98² và khai triển (2x − 3)²",
    steps: [
      "98² = (100 − 2)²",
      "= 100² − 2·100·2 + 2²",
      "= 10 000 − 400 + 4 = 9 604",
      "(2x − 3)² = 4x² − 12x + 9",
    ],
    result: "9 604 và 4x² − 12x + 9",
    memory: "Giống bình phương tổng, chỉ đổi dấu ở hạng tử giữa; hạng tử cuối vẫn là +b².",
    mistake: "Viết sai dấu cuối: (x − 2)² = x² − 4x − 4.",
    quiz: {
      question: "Khai triển đúng của (3x − 1)² là gì?",
      hint: "Bình phương cả hệ số 3: (3x)² = 9x².",
      options: ["3x² − 6x + 1", "9x² − 6x + 1", "9x² − 3x − 1", "9x² + 6x + 1"],
      answer: 1,
      explanation: "(3x − 1)² = (3x)² − 2·3x·1 + 1² = 9x² − 6x + 1.",
    },
  },
  {
    id: 3,
    shortName: "a² − b²",
    name: "Hiệu hai bình phương",
    formula: "a² − b² = (a − b)(a + b)",
    type: "diff-two-sq",
    storyTitle: "Cắt góc tờ giấy rồi ghép lại",
    story: "Từ hình vuông cạnh a, bỏ đi hình vuông cạnh b. Phần diện tích còn lại là a² − b²; khi cắt và ghép lại, phần này tạo thành hình chữ nhật có hai cạnh (a − b) và (a + b).",
    exampleTitle: "Tính nhẩm 97 × 103 và phân tích 4x² − 25",
    steps: [
      "97 × 103 = (100 − 3)(100 + 3)",
      "= 100² − 3² = 10 000 − 9 = 9 991",
      "4x² − 25 = (2x)² − 5²",
      "= (2x − 5)(2x + 5)",
    ],
    result: "9 991 và (2x − 5)(2x + 5)",
    memory: "Hiệu hai bình phương bằng hiệu hai biểu thức nhân với tổng hai biểu thức.",
    mistake: "Nhầm a² − b² với (a − b)². Hai biểu thức này không giống nhau.",
    quiz: {
      question: "Tích 48 × 52 có thể viết thành biểu thức nào?",
      hint: "48 và 52 cùng cách số tròn chục 50 đúng 2 đơn vị.",
      options: ["50² − 4²", "50² − 2²", "50² + 2²", "(50 − 2)²"],
      answer: 1,
      explanation: "48 × 52 = (50 − 2)(50 + 2) = 50² − 2² = 2 496.",
    },
  },
  {
    id: 4,
    shortName: "(a + b)³",
    name: "Lập phương của một tổng",
    formula: "(a + b)³ = a³ + 3a²b + 3ab² + b³",
    type: "cubic",
    storyTitle: "Ghép khối lập phương cạnh (a + b)",
    story: "Khối lập phương cạnh (a + b) có thể chia thành 8 khối nhỏ: một khối a³, ba khối dạng a²b, ba khối dạng ab² và một khối b³.",
    exampleTitle: "Khai triển (x + 2)³",
    steps: [
      "Áp dụng công thức với a = x, b = 2:",
      "(x + 2)³ = x³ + 3·x²·2 + 3·x·2² + 2³",
      "= x³ + 6x² + 12x + 8",
    ],
    result: "x³ + 6x² + 12x + 8",
    memory: "Hệ số 1 – 3 – 3 – 1; số mũ của a giảm dần, số mũ của b tăng dần.",
    mistake: "Quên hệ số 3 ở một trong hai hạng tử giữa.",
    quiz: {
      question: "Trong (x + 1)³ = x³ + … + 3x + 1, hạng tử còn thiếu là gì?",
      hint: "Hạng tử thứ hai có dạng 3a²b.",
      options: ["x²", "3x²", "6x²", "3x"],
      answer: 1,
      explanation: "3·x²·1 = 3x².",
    },
  },
  {
    id: 5,
    shortName: "(a − b)³",
    name: "Lập phương của một hiệu",
    formula: "(a − b)³ = a³ − 3a²b + 3ab² − b³",
    type: "cubic",
    storyTitle: "Thể tích phần lõi còn lại của khối gỗ",
    story: "Công thức có cấu trúc hệ số giống lập phương của tổng. Khi thay b bằng −b, các hạng tử chứa b với số mũ lẻ mang dấu trừ.",
    exampleTitle: "Khai triển (x − 1)³ và tính nhanh 99³",
    steps: [
      "(x − 1)³ = x³ − 3x² + 3x − 1",
      "99³ = (100 − 1)³",
      "= 1 000 000 − 30 000 + 300 − 1",
      "= 970 299",
    ],
    result: "x³ − 3x² + 3x − 1 và 970 299",
    memory: "Hệ số 1 – 3 – 3 – 1, dấu xen kẽ: cộng, trừ, cộng, trừ.",
    mistake: "Nhầm hạng tử cuối thành +b³ thay vì −b³.",
    quiz: {
      question: "Dấu các hạng tử trong khai triển (a − b)³ lần lượt là gì?",
      hint: "Hệ số có dạng 1 – 3 – 3 – 1.",
      options: ["+, −, −, −", "+, −, +, −", "+, +, −, −", "+, −, +, +"],
      answer: 1,
      explanation: "(a − b)³ = +a³ − 3a²b + 3ab² − b³.",
    },
  },
  {
    id: 6,
    shortName: "a³ + b³",
    name: "Tổng hai lập phương",
    formula: "a³ + b³ = (a + b)(a² − ab + b²)",
    type: "cubic",
    storyTitle: "Tách tổng thể tích hai khối lập phương",
    story: "Tổng hai lập phương được phân tích thành tích của một nhị thức bậc nhất và một tam thức bậc hai. Hãy chú ý dấu ở hạng tử giữa của ngoặc thứ hai.",
    exampleTitle: "Phân tích x³ + 8 thành nhân tử",
    steps: [
      "Nhận diện 8 = 2³:",
      "x³ + 8 = x³ + 2³",
      "= (x + 2)(x² − 2x + 4)",
    ],
    result: "(x + 2)(x² − 2x + 4)",
    memory: "Ngoặc đầu mang dấu cộng; ngoặc sau có hạng tử giữa mang dấu trừ. Không có hệ số 2 trước ab.",
    mistake: "Viết ngoặc sau thành (a² − 2ab + b²), thừa hệ số 2.",
    quiz: {
      question: "Phân tích x³ + 27 thành nhân tử.",
      hint: "27 = 3³; ngoặc đầu là (x + 3).",
      options: ["(x + 3)(x² − 6x + 9)", "(x + 3)(x² − 3x + 9)", "(x − 3)(x² + 3x + 9)", "(x + 3)(x² + 3x + 9)"],
      answer: 1,
      explanation: "x³ + 3³ = (x + 3)(x² − 3x + 9).",
    },
  },
  {
    id: 7,
    shortName: "a³ − b³",
    name: "Hiệu hai lập phương",
    formula: "a³ − b³ = (a − b)(a² + ab + b²)",
    type: "cubic",
    storyTitle: "Chênh lệch thể tích hai khối lập phương",
    story: "Hiệu hai lập phương được phân tích thành tích có nhân tử (a − b). Công thức thường hữu ích khi rút gọn và phân tích biểu thức bậc ba.",
    exampleTitle: "Phân tích 8x³ − 1 thành nhân tử",
    steps: [
      "Viết lại: 8x³ − 1 = (2x)³ − 1³",
      "Áp dụng công thức:",
      "= (2x − 1)(4x² + 2x + 1)",
    ],
    result: "(2x − 1)(4x² + 2x + 1)",
    memory: "Ngoặc đầu mang dấu trừ; ngoặc sau có các dấu cộng. Không có hệ số 2 trước ab.",
    mistake: "Nhầm dấu ở ngoặc sau thành −ab.",
    quiz: {
      question: "Rút gọn (x − 2)(x² + 2x + 4) được kết quả nào?",
      hint: "Đây là vế phải của hằng đẳng thức số 7 với a = x, b = 2.",
      options: ["x³ − 2", "x³ − 6", "x³ − 8", "x³ + 8"],
      answer: 2,
      explanation: "(x − 2)(x² + 2x + 2²) = x³ − 2³ = x³ − 8.",
    },
  },
];

function AreaDiagram({ a, b, type }: { a: number; b: number; type: Identity["type"] }) {
  const unit = 25;
  const x = 40;
  const y = 38;
  const aw = a * unit;
  const bw = b * unit;
  const total = aw + bw;
  if (type === "sum-sq") {
    return (
      <svg viewBox="0 0 390 340" role="img" aria-label="Hình vuông cạnh a cộng b được chia thành bốn phần diện tích" className="w-full">
        <rect x={x} y={y} width={aw} height={aw} fill="#bfdbfe" stroke="white" strokeWidth="2" />
        <rect x={x + aw} y={y} width={bw} height={aw} fill="#99f6e4" stroke="white" strokeWidth="2" />
        <rect x={x} y={y + aw} width={aw} height={bw} fill="#99f6e4" stroke="white" strokeWidth="2" />
        <rect x={x + aw} y={y + aw} width={bw} height={bw} fill="#fcd34d" stroke="white" strokeWidth="2" />
        <rect x={x} y={y} width={total} height={total} fill="none" stroke="#334155" strokeWidth="2" rx="3" />
        <g fill="#0f172a" fontSize="13" fontWeight="700" textAnchor="middle">
          <text x={x + aw / 2} y={y + aw / 2}>a²</text>
          <text x={x + aw + bw / 2} y={y + aw / 2}>ab</text>
          <text x={x + aw / 2} y={y + aw + bw / 2}>ab</text>
          <text x={x + aw + bw / 2} y={y + aw + bw / 2}>b²</text>
          <text x={x + total / 2} y={y - 13}>Cạnh = a + b = {a + b}</text>
          <text x={x + aw / 2} y={y + total + 22}>a = {a}</text>
          <text x={x + aw + bw / 2} y={y + total + 22}>b = {b}</text>
        </g>
      </svg>
    );
  }
  if (type === "diff-sq") {
    const side = a * unit;
    const cut = b * unit;
    const remain = side - cut;
    return (
      <svg viewBox="0 0 390 340" role="img" aria-label="Minh họa bình phương của một hiệu với hai dải bị trừ và góc được cộng bù" className="w-full">
        <rect x={x} y={y} width={side} height={side} fill="#bfdbfe" stroke="#334155" strokeWidth="2" />
        <rect x={x + remain} y={y} width={cut} height={side} fill="#fda4af" opacity=".8" />
        <rect x={x} y={y + remain} width={side} height={cut} fill="#fda4af" opacity=".8" />
        <rect x={x + remain} y={y + remain} width={cut} height={cut} fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
        <rect x={x} y={y} width={remain} height={remain} fill="#6ee7b7" stroke="white" strokeWidth="2" />
        <g fill="#0f172a" fontSize="12" fontWeight="700" textAnchor="middle">
          <text x={x + remain / 2} y={y + remain / 2}> (a − b)² </text>
          <text x={x + remain + cut / 2} y={y + side / 2}>−ab</text>
          <text x={x + side / 2} y={y + remain + cut / 2}>−ab</text>
          <text x={x + remain + cut / 2} y={y + remain + cut / 2}>+b²</text>
          <text x={x + side / 2} y={y - 13}>a = {a}</text>
        </g>
      </svg>
    );
  }
  if (type === "diff-two-sq") {
    const side = a * unit;
    const cut = b * unit;
    const remain = side - cut;
    return (
      <svg viewBox="0 0 390 340" role="img" aria-label="Hình vuông lớn trừ đi hình vuông nhỏ để tạo hiệu hai bình phương" className="w-full">
        <rect x={x} y={y} width={side} height={side} fill="#93c5fd" stroke="#334155" strokeWidth="2" />
        <rect x={x + side - cut} y={y + side - cut} width={cut} height={cut} fill="white" stroke="#e11d48" strokeDasharray="5 4" strokeWidth="2" />
        <g fill="#0f172a" fontSize="13" fontWeight="700" textAnchor="middle">
          <text x={x + side / 2} y={y + side / 2}>a²</text>
          <text x={x + side - cut / 2} y={y + side - cut / 2}>b²</text>
          <text x={x + side / 2} y={y - 13}>a = {a}</text>
          <text x={x + side - cut / 2} y={y + side + 20}>b = {b}</text>
        </g>
        <text x={x + side / 2} y={y + side + 48} fill="#0f172a" fontSize="12" fontWeight="700" textAnchor="middle">Phần còn lại = a² − b²</text>
      </svg>
    );
  }
  const lhs = type === "cubic" ? (a + b) ** 3 : 0;
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl bg-slate-50 p-5 text-center">
      <div className="grid grid-cols-2 gap-3">
        {["a³", "3a²b", "3ab²", "b³"].map((label, i) => (
          <div key={label} className={"flex h-20 w-24 items-center justify-center rounded-xl text-lg font-black " + (i === 3 ? "bg-amber-200 text-amber-950" : i === 0 ? "bg-blue-200 text-blue-950" : "bg-teal-100 text-teal-950")}>{label}</div>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-600">Các nhóm hạng tử tạo nên khai triển lập phương.</p>
      <p className="mt-2 text-xs text-slate-500">Với a = {a}, b = {b}, (a + b)³ = {lhs.toLocaleString("vi-VN")}</p>
    </div>
  );
}

function FormulaHeader({ title, eyebrow, description }: { title: string; eyebrow: string; description: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{title}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

export default function HangDangThucLearning() {
  const [activeId, setActiveId] = useState(1);
  const [tab, setTab] = useState<"visual" | "deep" | "practice">("visual");
  const [a, setA] = useState(4);
  const [b, setB] = useState(2);
  const [answer, setAnswer] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const current = identities[activeId - 1];
  const safeB = Math.min(b, Math.max(1, a - 1));
  const left = a + safeB;
  const right = a - safeB;
  const numericCheck = useMemo(() => {
    switch (activeId) {
      case 1: return { lhs: left ** 2, rhs: a ** 2 + 2 * a * safeB + safeB ** 2 };
      case 2: return { lhs: right ** 2, rhs: a ** 2 - 2 * a * safeB + safeB ** 2 };
      case 3: return { lhs: a ** 2 - safeB ** 2, rhs: (a - safeB) * (a + safeB) };
      case 4: return { lhs: left ** 3, rhs: a ** 3 + 3 * a ** 2 * safeB + 3 * a * safeB ** 2 + safeB ** 3 };
      case 5: return { lhs: right ** 3, rhs: a ** 3 - 3 * a ** 2 * safeB + 3 * a * safeB ** 2 - safeB ** 3 };
      case 6: return { lhs: a ** 3 + safeB ** 3, rhs: (a + safeB) * (a ** 2 - a * safeB + safeB ** 2) };
      default: return { lhs: a ** 3 - safeB ** 3, rhs: (a - safeB) * (a ** 2 + a * safeB + safeB ** 2) };
    }
  }, [activeId, a, safeB, left, right]);
  const handleIdentity = (id: number) => {
    setActiveId(id);
    setAnswer(null);
    setShowHint(false);
  };

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" className="font-extrabold tracking-tight text-slate-950">DMN<span className="text-teal-600">.</span></Link>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-500">Toán học tương tác</span>
          </div>
          <Link href="/" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">← Trang chủ</Link>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-full bg-teal-50 px-3 py-1.5 text-teal-800">ĐẠI SỐ</span>
            <span>·</span><span>7 HẰNG ĐẲNG THỨC ĐÁNG NHỚ</span>
          </div>
          <div className="mt-5 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <h1 className="max-w-3xl text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Hiểu bản chất. Nhìn ra quy luật. <span className="text-teal-700">Vận dụng linh hoạt.</span></h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">Khám phá 7 hằng đẳng thức qua mô hình trực quan, ví dụ thực tế, phương pháp tư duy nhanh và bài tập kiểm chứng.</p>
            </div>
            <div className="flex gap-2 text-xs text-slate-500">
              <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"><strong className="block text-lg text-slate-900">07</strong>Công thức</span>
              <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"><strong className="block text-lg text-slate-900">03</strong>Chặng học</span>
            </div>
          </div>
          <div className="mt-7 inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
            {([
              ["visual", "01 · Trực quan & thực tế"],
              ["deep", "02 · Hiểu sâu & ví dụ"],
              ["practice", "03 · Bài tập tương tác"],
            ] as const).map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} className={"rounded-lg px-3 py-2 text-xs font-bold transition sm:px-4 " + (tab === id ? "bg-white text-slate-950 shadow-sm" : "text-slate-500 hover:text-slate-900")}>{label}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-7">
          {identities.map((item) => (
            <button key={item.id} onClick={() => handleIdentity(item.id)} className={"rounded-xl border p-3 text-left transition " + (activeId === item.id ? "border-slate-900 bg-slate-900 text-white shadow-md" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:shadow-sm")}>
              <span className={"block text-[10px] font-bold uppercase tracking-wider " + (activeId === item.id ? "text-teal-300" : "text-slate-400")}>Số {item.id}</span>
              <span className="mt-1 block text-sm font-extrabold">{item.shortName}</span>
              <span className={"mt-1 block text-[11px] leading-4 " + (activeId === item.id ? "text-slate-300" : "text-slate-500")}>{item.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-teal-700">HẰNG ĐẲNG THỨC SỐ {current.id}</p>
              <h2 className="mt-1 text-xl font-black text-slate-950 sm:text-2xl">{current.name}</h2>
            </div>
            <button onClick={() => setTab(tab === "visual" ? "deep" : tab === "deep" ? "practice" : "visual")} className="rounded-lg bg-teal-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-teal-800">
              {tab === "visual" ? "Xem ví dụ & mẹo nhớ →" : tab === "deep" ? "Làm bài tập ngay →" : "Quay lại mô hình"}
            </button>
          </div>
          <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50 px-4 py-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Công thức trọng tâm</p>
            <p className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{current.formula}</p>
          </div>

          {tab === "visual" && (
            <div className="mt-7 grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><h3 className="text-lg font-extrabold">Mô hình trực quan tương tác</h3><p className="mt-1 text-sm text-slate-500">Thay đổi a, b để kiểm chứng sự thay đổi của biểu thức.</p></div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">Mô hình số học</span>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-[.8fr_1.2fr] sm:items-center">
                  <div className="space-y-5 rounded-xl bg-slate-50 p-4">
                    <label className="block text-sm font-semibold">Giá trị a <span className="float-right rounded-md bg-white px-2 py-0.5 font-mono text-teal-800">{a}</span>
                      <input type="range" min="2" max="7" value={a} onChange={(e) => { setA(Number(e.target.value)); if (Number(e.target.value) <= safeB) setB(Math.max(1, Number(e.target.value) - 1)); }} className="mt-3 w-full accent-teal-700" />
                    </label>
                    <label className="block text-sm font-semibold">Giá trị b <span className="float-right rounded-md bg-white px-2 py-0.5 font-mono text-amber-800">{safeB}</span>
                      <input type="range" min="1" max={Math.max(1, Math.min(5, a - 1))} value={safeB} onChange={(e) => setB(Number(e.target.value))} className="mt-3 w-full accent-amber-500" />
                    </label>
                    <div className="rounded-xl bg-slate-900 p-4 text-white">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Kiểm chứng hai vế</p>
                      <div className="mt-2 flex items-center justify-between text-sm"><span>Vế trái</span><strong className="font-mono">{numericCheck.lhs.toLocaleString("vi-VN")}</strong></div>
                      <div className="mt-1 flex items-center justify-between text-sm"><span>Vế phải</span><strong className="font-mono">{numericCheck.rhs.toLocaleString("vi-VN")}</strong></div>
                      <div className="mt-3 border-t border-white/15 pt-3 text-xs font-bold text-emerald-300">✓ Hai vế bằng nhau</div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-[#fbfcfd] p-2">
                    <AreaDiagram a={a} b={safeB} type={current.type} />
                  </div>
                </div>
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">{current.type === "cubic" ? "Với nhóm lập phương, mô hình số học giúp kiểm tra hai vế tại các giá trị a, b đang chọn." : "Quan sát các phần diện tích và đối chiếu từng phần với các hạng tử trong công thức."}</p>
              </div>
              <aside className="space-y-4">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Ứng dụng thực tế</p>
                  <h3 className="mt-2 text-base font-extrabold">{current.storyTitle}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{current.story}</p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-800">Mẹo ghi nhớ cốt lõi</p>
                  <p className="mt-2 text-sm leading-6 text-amber-950">{current.memory}</p>
                </div>
              </aside>
            </div>
          )}

          {tab === "deep" && (
            <div className="mt-7 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
              <div className="rounded-xl border border-slate-200 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Ví dụ cụ thể · Tư duy nhanh</p>
                <h3 className="mt-2 text-lg font-extrabold">{current.exampleTitle}</h3>
                <ol className="mt-5 space-y-3">
                  {current.steps.map((step, index) => <li key={step} className="flex gap-3 text-sm leading-6 text-slate-700"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-black text-teal-800">{index + 1}</span><span>{step}</span></li>)}
                </ol>
                <div className="mt-5 rounded-xl bg-slate-900 p-4 text-white"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Kết quả</p><p className="mt-2 text-lg font-extrabold">{current.result}</p></div>
              </div>
              <div className="space-y-4">
                <div className="rounded-xl border border-teal-100 bg-teal-50 p-5"><p className="text-xs font-bold uppercase tracking-wider text-teal-800">Quy luật nhận diện nhanh</p><p className="mt-2 text-sm leading-6 text-teal-950">{current.memory}</p></div>
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-5"><p className="text-xs font-bold uppercase tracking-wider text-rose-800">Lỗi sai thường gặp</p><p className="mt-2 text-sm leading-6 text-rose-950">{current.mistake}</p></div>
                <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Gợi ý tự học</p><p className="mt-2 text-sm leading-6 text-slate-600">Thử thay a, b bằng các số khác nhau, đọc thành tiếng từng hạng tử rồi tự giải thích vì sao dấu và hệ số xuất hiện như vậy.</p></div>
              </div>
            </div>
          )}

          {tab === "practice" && (
            <div className="mx-auto mt-7 max-w-3xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="text-xs font-bold uppercase tracking-wider text-teal-700">Câu hỏi kiểm chứng</p><h3 className="mt-1 text-lg font-extrabold">Hằng đẳng thức số {current.id}</h3></div>
                <button onClick={() => setShowHint(!showHint)} className="text-xs font-bold text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-teal-800">{showHint ? "Ẩn gợi ý" : "Xem gợi ý"}</button>
              </div>
              <p className="mt-5 text-base font-semibold leading-7 text-slate-900">{current.quiz.question}</p>
              {showHint && <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"><strong>Gợi ý:</strong> {current.quiz.hint}</div>}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {current.quiz.options.map((option, index) => {
                  const picked = answer === index;
                  const correct = index === current.quiz.answer;
                  const style = answer === null ? "border-slate-200 bg-white text-slate-800 hover:border-teal-400" : correct ? "border-emerald-400 bg-emerald-50 text-emerald-950" : picked ? "border-rose-400 bg-rose-50 text-rose-950" : "border-slate-200 bg-white text-slate-400";
                  return <button key={option} onClick={() => setAnswer(index)} className={"flex items-center justify-between rounded-xl border p-4 text-left text-sm font-semibold transition " + style}><span>{String.fromCharCode(65 + index)}. {option}</span>{answer !== null && correct && <span className="text-emerald-700">✓</span>}{answer !== null && picked && !correct && <span className="text-rose-700">×</span>}</button>;
                })}
              </div>
              {answer !== null && <div className={"mt-4 rounded-xl border p-4 " + (answer === current.quiz.answer ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50")}>
                <p className={"font-extrabold " + (answer === current.quiz.answer ? "text-emerald-900" : "text-rose-900")}>{answer === current.quiz.answer ? "Chính xác! Bạn đã nắm được quy luật." : "Chưa chính xác. Hãy thử đọc lại công thức."}</p>
                <p className="mt-2 text-sm leading-6 text-slate-700"><strong>Giải thích:</strong> {current.quiz.explanation}</p>
                <button onClick={() => setAnswer(null)} className="mt-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">Làm lại câu này</button>
              </div>}
            </div>
          )}
        </div>
      </section>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:px-6">
          <span>Learning lab · Học hiểu bản chất, ghi nhớ quy luật, vận dụng linh hoạt.</span>
          <Link href="/" className="font-bold text-teal-800 hover:underline">Quay về trang chủ ↑</Link>
        </div>
      </footer>
    </main>
  );
}
