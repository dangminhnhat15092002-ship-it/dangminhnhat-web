import Link from "next/link";
import "./home.css";

const rooms = [
  {
    href: "/studio-3d",
    number: "01",
    eyebrow: "KHÔNG GIAN 3D",
    title: "Khám phá hình học không gian",
    description:
      "Dựng hình, xoay đa góc nhìn, thay đổi tọa độ và quan sát các khối hình học ngay trên trình duyệt.",
    action: "Mở không gian 3D",
    className: "room-card--blue",
  },
  {
    href: "/hang-dang-thuc",
    number: "02",
    eyebrow: "TOÁN HỌC TƯƠNG TÁC",
    title: "Học hằng đẳng thức trực quan",
    description:
      "Khám phá công thức qua mô hình diện tích, học theo từng bước và kiểm tra kiến thức bằng bài tập.",
    action: "Vào phòng Toán học",
    className: "room-card--violet",
  },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7" />
    </svg>
  );
}

function BrandMark({ label, symbol }: { label: string; symbol: string }) {
  return (
    <div className="brand-mark" aria-label={label} title={label}>
      <span>{symbol}</span>
    </div>
  );
}

function GeometryArtwork() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="art-orbit art-orbit--one" />
      <div className="art-orbit art-orbit--two" />
      <div className="art-grid" />
      <div className="art-cube">
        <div className="cube-face cube-face--front" />
        <div className="cube-face cube-face--side" />
        <div className="cube-face cube-face--top" />
        <span className="cube-dot cube-dot--a" />
        <span className="cube-dot cube-dot--b" />
        <span className="cube-dot cube-dot--c" />
      </div>
      <span className="art-label art-label--top">x · y · z</span>
      <span className="art-label art-label--bottom">LEARN BY EXPLORING</span>
      <span className="art-spark art-spark--one">✳</span>
      <span className="art-spark art-spark--two">✦</span>
    </div>
  );
}

function RoomArtwork({ variant }: { variant: "blue" | "violet" }) {
  if (variant === "blue") {
    return (
      <div className="room-art room-art--geometry" aria-hidden="true">
        <div className="mini-grid" />
        <div className="mini-pyramid">
          <span className="pyramid-face pyramid-face--left" />
          <span className="pyramid-face pyramid-face--right" />
          <span className="pyramid-base" />
        </div>
        <span className="mini-axis mini-axis--x">x</span>
        <span className="mini-axis mini-axis--y">y</span>
        <span className="mini-axis mini-axis--z">z</span>
      </div>
    );
  }

  return (
    <div className="room-art room-art--algebra" aria-hidden="true">
      <div className="algebra-square">
        <span className="algebra-cell algebra-cell--a">a²</span>
        <span className="algebra-cell algebra-cell--b">ab</span>
        <span className="algebra-cell algebra-cell--c">ab</span>
        <span className="algebra-cell algebra-cell--d">b²</span>
      </div>
      <span className="algebra-caption"> (a + b)² </span>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="learning-home">
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand-lockup" aria-label="Learning Lab - Trang chủ">
            <div className="brand-logos">
              <BrandMark label="Vị trí logo thứ nhất" symbol="L" />
              <BrandMark label="Vị trí logo thứ hai" symbol="✳" />
            </div>
            <span className="brand-divider" />
            <span className="brand-name">
              <strong>LEARNING LAB</strong>
              <small>HỌC TẬP · KHÁM PHÁ · SÁNG TẠO</small>
            </span>
          </Link>
          <nav className="header-nav" aria-label="Điều hướng chính">
            <a href="#phong-hoc">Phòng học</a>
            <a href="#gioi-thieu">Giới thiệu</a>
            <Link className="header-cta" href="/studio-3d">Bắt đầu học <ArrowIcon /></Link>
          </nav>
        </div>
      </header>

      <section className="hero-section" id="gioi-thieu">
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><span /> KHÔNG GIAN HỌC TẬP SỐ</div>
            <h1>Biến kiến thức<br /><em>thành trải nghiệm.</em></h1>
            <p className="hero-description">
              Học bằng cách quan sát, tương tác và tự mình khám phá. Những công cụ trực quan
              giúp các ý tưởng khó trở nên gần gũi và dễ hiểu hơn.
            </p>
            <div className="hero-actions">
              <Link href="#phong-hoc" className="primary-button">Khám phá phòng học <ArrowIcon /></Link>
              <span className="hero-note"><span className="note-dot" /> Sẵn sàng trên trình duyệt</span>
            </div>
            <div className="hero-stats">
              <div><strong>02</strong><span>Không gian học tập</span></div>
              <i />
              <div><strong>∞</strong><span>Khám phá không giới hạn</span></div>
            </div>
          </div>
          <GeometryArtwork />
        </div>
      </section>

      <section className="rooms-section" id="phong-hoc">
        <div className="section-heading">
          <div>
            <div className="eyebrow section-eyebrow">CHỌN KHÔNG GIAN CỦA BẠN</div>
            <h2>Mở một phòng học.</h2>
            <p>Mỗi công cụ là một cách mới để nhìn và hiểu kiến thức.</p>
          </div>
          <span className="section-index">LEARNING SPACES / 2026</span>
        </div>

        <div className="rooms-grid">
          {rooms.map((room) => (
            <article className={`room-card ${room.className}`} key={room.href}>
              <div className="room-card-top">
                <span className="room-number">{room.number} / 02</span>
                <span className="room-arrow"><ArrowIcon /></span>
              </div>
              <RoomArtwork variant={room.className === "room-card--blue" ? "blue" : "violet"} />
              <div className="room-content">
                <div className="room-eyebrow">{room.eyebrow}</div>
                <h3>{room.title}</h3>
                <p>{room.description}</p>
                <Link href={room.href} className="room-link">{room.action} <ArrowIcon /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-brand"><span className="footer-symbol">L</span><strong>LEARNING LAB</strong></div>
        <p>Học tập trực quan · Khơi mở tư duy · Nuôi dưỡng sáng tạo</p>
        <span className="footer-copy">© 2026 DANGMINHNHAT.IO.VN</span>
      </footer>
    </main>
  );
}
