import React from "react";
import { Composition, useCurrentFrame, useVideoConfig, interpolate, Easing, spring } from "remotion";
import { carouselCopy } from "./script";
import { carouselSize, carouselTheme as c } from "./theme";

type SlideKind = "hook" | "cashier" | "records" | "qr";
type CarouselProps = { readonly kind: SlideKind };

const ramp = (frame: number, input: number, output: number) =>
  interpolate(frame, [0, 18], [input, output], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

const pop = (frame: number, fps: number, delay = 0) =>
  spring({ frame, fps, delay, config: { damping: 20, stiffness: 115, mass: 0.8 } });

const Label: React.FC<{ children: React.ReactNode; light?: boolean }> = ({ children, light = false }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 11, color: light ? c.mint : c.tealDark, fontSize: 19, fontWeight: 900, letterSpacing: 2.2, textTransform: "uppercase" }}>
    <span style={{ width: 10, height: 10, borderRadius: 20, background: c.orange }} />{children}
  </div>
);

const Wordmark: React.FC<{ light?: boolean }> = ({ light = false }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, color: light ? c.cream : c.ink }}>
    <div style={{ width: 42, height: 42, borderRadius: 14, display: "grid", placeItems: "center", color: c.cream, background: c.teal, fontSize: 23 }}>☕</div>
    <div style={{ fontSize: 17, fontWeight: 900, letterSpacing: 1.7 }}>SISTEM KASIR WARKOP</div>
  </div>
);

const Arrow: React.FC<{ light?: boolean }> = ({ light = false }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 13, color: light ? c.mint : c.tealDark, fontSize: 19, fontWeight: 900, letterSpacing: 1.5 }}>
    GESER UNTUK LIHAT <span style={{ fontSize: 29, lineHeight: 1 }}>→</span>
  </span>
);

const Base: React.FC<{ kind: SlideKind; dark?: boolean; children: React.ReactNode }> = ({ kind, dark = false, children }) => {
  const frame = useCurrentFrame();
  const page = kind === "hook" ? "01" : kind === "cashier" ? "02" : kind === "records" ? "03" : "04";
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: dark ? `linear-gradient(145deg, ${c.tealDark}, ${c.deep} 70%)` : c.cream, color: dark ? c.cream : c.ink, fontFamily: 'Inter, "Segoe UI", ui-sans-serif, system-ui, sans-serif' }}>
      <div style={{ position: "absolute", width: 620, height: 620, borderRadius: "50%", right: -330, top: -370, background: c.orange, opacity: dark ? 0.11 : 0.13, filter: "blur(5px)" }} />
      <div style={{ position: "absolute", width: 540, height: 540, borderRadius: "50%", left: -350, bottom: -260, background: dark ? c.leaf : c.mint, opacity: 0.42, filter: "blur(4px)" }} />
      <div style={{ position: "absolute", top: 60, left: 64, right: 64, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: ramp(frame, 0, 1), translate: `0px ${interpolate(ramp(frame, 0, 1), [0, 1], [12, 0])}px` }}>
        <Wordmark light={dark} />
        <div style={{ color: dark ? "#B5CDC2" : c.muted, fontSize: 18, fontWeight: 800 }}>{page} / 04</div>
      </div>
      {children}
      <div style={{ position: "absolute", bottom: 55, left: 64, right: 64, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: ramp(frame, 0, 1) }}>
        <div style={{ width: 182, height: 7, borderRadius: 99, background: dark ? "rgba(255,255,255,.22)" : c.line, overflow: "hidden" }}>
          <div style={{ width: `${Number(page) * 25}%`, height: "100%", borderRadius: 99, background: c.orange }} />
        </div>
        {kind === "qr" ? <span style={{ color: c.mint, fontSize: 18, fontWeight: 900, letterSpacing: 1.2 }}>KENALI FITURNYA</span> : <Arrow light={dark} />}
      </div>
    </div>
  );
};

const Heading: React.FC<{ kind: SlideKind; dark?: boolean; size?: number }> = ({ kind, dark = false, size = 73 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copy = carouselCopy[kind];
  const accent = kind === "hook" ? c.orange : kind === "records" ? c.leaf : dark ? c.mint : c.teal;
  return (
    <div>
      <div style={{ opacity: pop(frame, fps, 2), translate: `0px ${interpolate(pop(frame, fps, 2), [0, 1], [18, 0])}px` }}><Label light={dark}>{copy.eyebrow}</Label></div>
      <div style={{ marginTop: 25, fontSize: size, lineHeight: 1.01, letterSpacing: -3.1, fontWeight: 900 }}>
        {copy.title.map((line, index) => (
          <div key={line} style={{ color: index === copy.title.length - 1 ? accent : dark ? c.cream : c.ink, opacity: pop(frame, fps, 6 + index * 5), translate: `0px ${interpolate(pop(frame, fps, 6 + index * 5), [0, 1], [30, 0])}px` }}>{line}</div>
        ))}
      </div>
      <div style={{ maxWidth: 800, marginTop: 24, color: dark ? "#D1E0D8" : c.muted, fontSize: 27, lineHeight: 1.4, fontWeight: 550, opacity: pop(frame, fps, 23), translate: `0px ${interpolate(pop(frame, fps, 23), [0, 1], [18, 0])}px` }}>{copy.description}</div>
    </div>
  );
};

const CoffeeCup: React.FC = () => (
  <svg width="244" height="270" viewBox="0 0 244 270" fill="none" aria-hidden="true">
    <path d="M53 87h136l-15 143H68L53 87Z" fill={c.cream} />
    <path d="M57 111h128l-2 26H59l-2-26Z" fill="#9B623A" />
    <path d="M190 115h17c21 0 21 38-2 45h-17" stroke={c.cream} strokeWidth="14" strokeLinecap="round" />
    <path d="M84 70c-16-18 18-24 2-43M122 68c-16-18 18-24 2-43M159 70c-16-18 18-24 2-43" stroke={c.orange} strokeWidth="7" strokeLinecap="round" />
    <circle cx="121" cy="171" r="27" fill={c.teal} />
    <path d="M107 171h28m-14-14v28" stroke={c.mint} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

const Receipt: React.FC<{ rotate?: number }> = ({ rotate = 0 }) => (
  <div style={{ width: 255, padding: 22, borderRadius: 22, background: c.white, color: c.ink, boxShadow: "0 22px 48px rgba(59,36,22,.12)", rotate: `${rotate}deg` }}>
    <div style={{ color: c.teal, fontSize: 14, fontWeight: 900, letterSpacing: 1.4 }}>CATATAN WARKOP</div>
    <div style={{ marginTop: 13, height: 2, background: c.line }} />
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 13, fontSize: 17, fontWeight: 800 }}><span>Pesanan</span><span>•••</span></div>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 11, fontSize: 17, fontWeight: 800 }}><span>Pengeluaran</span><span>•••</span></div>
    <div style={{ marginTop: 16, height: 2, background: c.line }} />
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 13, color: c.muted, fontSize: 14, fontWeight: 800 }}><span>HARI INI</span><span>TERCATAT</span></div>
  </div>
);

const FinderCard: React.FC = () => (
  <div style={{ width: 352, padding: 26, borderRadius: 31, background: c.white, color: c.ink, boxShadow: "0 26px 65px rgba(16,43,40,.15)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div><div style={{ color: c.muted, fontSize: 14, fontWeight: 900, letterSpacing: 1.2 }}>KASIR</div><div style={{ fontSize: 24, marginTop: 5, fontWeight: 900 }}>Pesanan hari ini</div></div>
      <div style={{ width: 44, height: 44, borderRadius: 15, display: "grid", placeItems: "center", color: c.teal, background: c.paleGreen, fontSize: 22 }}>☕</div>
    </div>
    <div style={{ display: "flex", gap: 8, marginTop: 23 }}>
      {["Semua", "Minuman", "Makanan"].map((x, i) => <div key={x} style={{ borderRadius: 99, padding: "10px 13px", background: i === 0 ? c.teal : "#F3F1EB", color: i === 0 ? c.white : c.muted, fontSize: 14, fontWeight: 850 }}>{x}</div>)}
    </div>
    <div style={{ marginTop: 17, display: "flex", alignItems: "center", gap: 14, padding: 14, borderRadius: 18, background: "#FAF8F2" }}>
      <div style={{ width: 54, height: 54, borderRadius: 15, display: "grid", placeItems: "center", background: c.tan, fontSize: 27 }}>☕</div>
      <div style={{ flex: 1 }}><div style={{ fontSize: 17, fontWeight: 900 }}>Kopi pilihan</div><div style={{ marginTop: 4, color: c.muted, fontSize: 13 }}>Menu warkop</div></div>
      <div style={{ width: 36, height: 36, borderRadius: 11, display: "grid", placeItems: "center", background: c.teal, color: c.white, fontSize: 25, fontWeight: 700 }}>+</div>
    </div>
    <div style={{ marginTop: 15, borderRadius: 18, background: c.deep, padding: 18, color: c.white }}>
      <div style={{ display: "flex", justifyContent: "space-between", color: "#CBE5D5", fontSize: 14, fontWeight: 800 }}><span>KERANJANG</span><span>01</span></div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 19, fontWeight: 900 }}><span>Item pesanan</span><span>•••</span></div>
      <div style={{ marginTop: 16, borderRadius: 12, background: c.teal, textAlign: "center", padding: 12, fontSize: 15, fontWeight: 900 }}>PILIH PEMBAYARAN</div>
    </div>
  </div>
);

const CashierSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 19);
  return (
    <Base kind="cashier" dark>
      <div style={{ position: "absolute", top: 192, left: 70, right: 70 }}><Heading kind="cashier" dark size={72} /></div>
      <div style={{ position: "absolute", left: 76, bottom: 150, rotate: "-6deg", opacity: p, scale: interpolate(p, [0, 1], [.88, 1]) }}><Receipt /></div>
      <div style={{ position: "absolute", right: 58, bottom: 125, rotate: "3deg", opacity: p, scale: interpolate(p, [0, 1], [.88, 1]) }}><FinderCard /></div>
      <div style={{ position: "absolute", left: 70, bottom: 480, width: 86, height: 86, borderRadius: 26, display: "grid", placeItems: "center", background: c.orange, color: c.coffee, fontSize: 32, fontWeight: 950, opacity: p }}>✓</div>
    </Base>
  );
};

const HookSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 21);
  return (
    <Base kind="hook">
      <div style={{ position: "absolute", top: 195, left: 70, right: 70 }}><Heading kind="hook" size={83} /></div>
      <div style={{ position: "absolute", left: 73, bottom: 190, zIndex: 2, opacity: p, translate: `0px ${interpolate(p, [0, 1], [25, 0])}px` }}><Receipt rotate={-5} /></div>
      <div style={{ position: "absolute", right: 75, bottom: 186, zIndex: 3, scale: interpolate(p, [0, 1], [.85, 1]), rotate: "6deg" }}><CoffeeCup /></div>
      <div style={{ position: "absolute", right: 87, bottom: 516, zIndex: 1, opacity: p, rotate: "7deg" }}><Receipt rotate={7} /></div>
      <div style={{ position: "absolute", left: 80, bottom: 118, color: c.tealDark, fontSize: 18, fontWeight: 900, letterSpacing: 1.1 }}>PESANAN · BON · PENGELUARAN</div>
    </Base>
  );
};

const RecordsSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 17);
  const bars = [70, 110, 84, 136, 96, 122];
  return (
    <Base kind="records">
      <div style={{ position: "absolute", top: 195, left: 70, right: 70 }}><Heading kind="records" size={78} /></div>
      <div style={{ position: "absolute", left: 68, right: 68, bottom: 171, padding: 28, borderRadius: 34, background: c.white, boxShadow: "0 26px 70px rgba(59,36,22,.12)", opacity: p, scale: interpolate(p, [0, 1], [.93, 1]) }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div><div style={{ color: c.muted, fontSize: 15, fontWeight: 900, letterSpacing: 1.4 }}>RINGKASAN USAHA</div><div style={{ marginTop: 6, fontSize: 26, fontWeight: 900 }}>Catatan harian</div></div>
          <div style={{ padding: "10px 14px", borderRadius: 13, background: c.paleGreen, color: c.tealDark, fontSize: 14, fontWeight: 900 }}>Laporan</div>
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <div style={{ flex: 1, padding: 17, borderRadius: 20, background: "#F7F4EC" }}><div style={{ color: c.muted, fontSize: 14, fontWeight: 850 }}>PENGELUARAN</div><div style={{ marginTop: 8, fontSize: 20, fontWeight: 900 }}>Tercatat</div></div>
          <div style={{ flex: 1, padding: 17, borderRadius: 20, background: "#F7F4EC" }}><div style={{ color: c.muted, fontSize: 14, fontWeight: 850 }}>BON BERJALAN</div><div style={{ marginTop: 8, fontSize: 20, fontWeight: 900 }}>Terpantau</div></div>
        </div>
        <div style={{ marginTop: 18, padding: 20, borderRadius: 22, background: c.deep, color: c.white }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: 18, fontWeight: 900 }}>Pemasukan &amp; laba</div><div style={{ color: c.mint, fontSize: 14, fontWeight: 850 }}>Laporan periode</div></div>
          <div style={{ height: 160, display: "flex", gap: 20, alignItems: "end", marginTop: 16 }}>
            {bars.map((height, i) => <div key={i} style={{ flex: 1, height, borderRadius: "12px 12px 4px 4px", background: i === 3 ? c.orange : c.leaf, opacity: interpolate(frame, [i * 4, 18 + i * 4], [.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />)}
          </div>
          <div style={{ marginTop: 11, height: 1, background: "rgba(255,255,255,.2)" }} />
        </div>
      </div>
    </Base>
  );
};

const QrVisual: React.FC = () => {
  const cells: readonly [number, number, number, number][] = [
    [0, 0, 5, 5], [7, 0, 2, 2], [11, 0, 2, 4], [16, 0, 5, 5],
    [0, 7, 2, 2], [4, 7, 4, 3], [10, 7, 3, 2], [15, 7, 2, 3], [19, 7, 2, 2],
    [0, 11, 5, 2], [7, 11, 2, 5], [11, 11, 4, 2], [17, 11, 4, 2],
    [0, 16, 5, 5], [7, 17, 3, 2], [12, 16, 2, 5], [16, 17, 2, 2], [19, 16, 2, 5],
  ];
  return <div style={{ width: 228, height: 228, padding: 14, display: "grid", gridTemplateColumns: "repeat(21, 1fr)", gridTemplateRows: "repeat(21, 1fr)", gap: 2, background: c.white, borderRadius: 18 }}>{cells.map(([x, y, w, h], i) => <div key={i} style={{ gridColumn: `${x + 1} / span ${w}`, gridRow: `${y + 1} / span ${h}`, background: c.ink, borderRadius: i % 2 ? 1 : 3 }} />)}</div>;
};

const QrSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 15);
  return (
    <Base kind="qr" dark>
      <div style={{ position: "absolute", top: 182, left: 70, right: 70 }}><Heading kind="qr" dark size={77} /></div>
      <div style={{ position: "absolute", left: 68, right: 68, bottom: 166, display: "flex", alignItems: "center", gap: 29, padding: 28, borderRadius: 34, background: c.cream, color: c.ink, boxShadow: "0 27px 70px rgba(0,0,0,.24)", opacity: p, scale: interpolate(p, [0, 1], [.93, 1]) }}>
        <div style={{ padding: 14, borderRadius: 23, background: c.white, textAlign: "center" }}><QrVisual /><div style={{ marginTop: 8, color: c.muted, fontSize: 12, fontWeight: 900, letterSpacing: 1 }}>ILUSTRASI QR</div></div>
        <div style={{ flex: 1 }}>
          <div style={{ color: c.tealDark, fontSize: 16, fontWeight: 950, letterSpacing: 1.3 }}>SISTEM KASIR WARKOP</div>
          <div style={{ marginTop: 13, fontSize: 27, lineHeight: 1.08, fontWeight: 950 }}>Kelola warkop lebih tertata.</div>
          <div style={{ marginTop: 15, color: c.muted, fontSize: 17, lineHeight: 1.35, fontWeight: 650 }}>Transaksi · laporan · bon · pesanan QR</div>
          <div style={{ marginTop: 21, display: "inline-flex", padding: "12px 16px", borderRadius: 13, background: c.orange, color: c.coffee, fontSize: 16, fontWeight: 950 }}>KENALI FITURNYA</div>
        </div>
      </div>
    </Base>
  );
};

const Slide: React.FC<CarouselProps> = ({ kind }) => {
  if (kind === "hook") return <HookSlide />;
  if (kind === "cashier") return <CashierSlide />;
  if (kind === "records") return <RecordsSlide />;
  return <QrSlide />;
};

export const CarouselStills: React.FC = () => (
  <>
    <Composition id="Carousel01-Hook" component={Slide} width={carouselSize.width} height={carouselSize.height} fps={30} durationInFrames={60} defaultProps={{ kind: "hook" }} />
    <Composition id="Carousel02-Kasir" component={Slide} width={carouselSize.width} height={carouselSize.height} fps={30} durationInFrames={60} defaultProps={{ kind: "cashier" }} />
    <Composition id="Carousel03-Catatan" component={Slide} width={carouselSize.width} height={carouselSize.height} fps={30} durationInFrames={60} defaultProps={{ kind: "records" }} />
    <Composition id="Carousel04-QR" component={Slide} width={carouselSize.width} height={carouselSize.height} fps={30} durationInFrames={60} defaultProps={{ kind: "qr" }} />
  </>
);
