import React from "react";
import { Audio } from "@remotion/media";
import {
  Easing,
  interpolate,
  Series,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { promoScript } from "./script";
import { promoTheme as t } from "./theme";

const enter = (frame: number, fps: number, delay = 0) =>
  spring({ frame, fps, delay, config: { damping: 21, stiffness: 115, mass: 0.85 } });

const Reveal: React.FC<{ children: React.ReactNode; delay?: number; style?: React.CSSProperties }> = ({
  children,
  delay = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps, delay);
  return (
    <div style={{ opacity: p, translate: `0px ${interpolate(p, [0, 1], [34, 0])}px`, ...style }}>
      {children}
    </div>
  );
};

const Scene: React.FC<{ children: React.ReactNode; duration: number; dark?: boolean }> = ({
  children,
  duration,
  dark = false,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 13, duration - 12, duration], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        opacity,
        color: dark ? t.cream : t.ink,
        background: dark
          ? `radial-gradient(ellipse at 72% 35%, #17473F, ${t.deep} 68%)`
          : `radial-gradient(ellipse at 78% 25%, #E8D5B8 0%, ${t.cream} 64%)`,
        fontFamily: 'Inter, "Segoe UI", ui-sans-serif, system-ui, sans-serif',
      }}
    >
      <div style={{ position: "absolute", width: 680, height: 680, right: -320, bottom: -430, borderRadius: 999, background: t.green, opacity: dark ? 0.11 : 0.09, filter: "blur(12px)" }} />
      <div style={{ position: "absolute", width: 520, height: 520, left: -280, top: -370, borderRadius: 999, background: t.orange, opacity: 0.1, filter: "blur(16px)" }} />
      {children}
    </div>
  );
};

const Wordmark: React.FC<{ light?: boolean }> = ({ light = false }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 15, color: light ? t.cream : t.ink }}>
    <div style={{ width: 50, height: 50, borderRadius: 17, background: t.teal, color: t.cream, display: "grid", placeItems: "center", fontSize: 26 }}>☕</div>
    <div style={{ fontSize: 23, fontWeight: 900, letterSpacing: 2 }}>SISTEM KASIR WARKOP</div>
  </div>
);

const Eyebrow: React.FC<{ children: React.ReactNode; light?: boolean }> = ({ children, light = false }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, color: light ? t.mint : t.tealDark, fontSize: 22, fontWeight: 900, letterSpacing: 2.4, textTransform: "uppercase" }}>
    <span style={{ width: 12, height: 12, borderRadius: 20, background: t.orange }} />{children}
  </div>
);

const Headline: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({
  children,
  size = 86,
  color = t.ink,
  style,
}) => <div style={{ fontSize: size, lineHeight: 1.03, letterSpacing: -3, fontWeight: 950, color, ...style }}>{children}</div>;

const Body: React.FC<{ children: React.ReactNode; light?: boolean; style?: React.CSSProperties }> = ({
  children,
  light = false,
  style,
}) => <div style={{ fontSize: 34, lineHeight: 1.35, fontWeight: 550, color: light ? "#D1E0D8" : t.muted, ...style }}>{children}</div>;

const CoffeeCup: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bob = Math.sin((frame / fps) * Math.PI * 0.8) * 7;
  return (
    <div style={{ scale, translate: `0px ${bob}px`, width: 360, height: 390 }}>
      <svg viewBox="0 0 300 330" width="360" height="390" fill="none">
        <path d="M68 104h167l-18 180H86L68 104Z" fill={t.cream} />
        <path d="M74 134h155l-2 31H77l-3-31Z" fill="#9B623A" />
        <path d="M236 140h22c26 0 25 43-2 51h-22" stroke={t.cream} strokeWidth="17" strokeLinecap="round" />
        <path d="M108 83c-20-21 20-31 3-56m42 56c-20-21 20-31 3-56m42 56c-20-21 20-31 3-56" stroke={t.orange} strokeWidth="8" strokeLinecap="round" />
        <circle cx="151" cy="211" r="32" fill={t.teal} />
        <path d="M134 211h34m-17-17v34" stroke={t.mint} strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="153" cy="294" rx="92" ry="11" fill="#000" fillOpacity=".13" />
      </svg>
    </div>
  );
};

const Receipt: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ width: 390, padding: 27, borderRadius: 25, background: t.white, color: t.ink, boxShadow: "0 28px 70px rgba(59,36,22,.17)", ...style }}>
    <div style={{ color: t.teal, fontSize: 18, fontWeight: 900, letterSpacing: 1.5 }}>CATATAN WARKOP</div>
    <div style={{ height: 2, background: t.line, margin: "17px 0" }} />
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 13, fontSize: 22, fontWeight: 800 }}><span>Pesanan</span><span>•••</span></div>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 13, fontSize: 22, fontWeight: 800 }}><span>Pembayaran</span><span>•••</span></div>
    <div style={{ height: 2, background: t.line, margin: "19px 0 13px" }} />
    <div style={{ display: "flex", justifyContent: "space-between", color: t.muted, fontSize: 17, fontWeight: 800 }}><span>STRUK DIGITAL</span><span>TERSIMPAN</span></div>
  </div>
);

const ProblemIcon: React.FC<{ icon: string; label: string; index: number }> = ({ icon, label, index }) => (
  <Reveal delay={index * 8}>
    <div style={{ width: 492, minHeight: 150, borderRadius: 28, padding: "23px 30px", display: "flex", alignItems: "center", gap: 26, background: t.white, boxShadow: "0 20px 48px rgba(59,36,22,.1)", color: t.ink }}>
      <div style={{ width: 85, height: 85, borderRadius: 25, display: "grid", placeItems: "center", fontSize: 43, background: "#F8E6D6" }}>{icon}</div>
      <div style={{ fontSize: 32, fontWeight: 900 }}>{label}</div>
    </div>
  </Reveal>
);

const MenuPanel: React.FC = () => (
  <div style={{ width: 780, borderRadius: 36, background: t.white, color: t.ink, padding: 30, boxShadow: "0 35px 90px rgba(0,0,0,.28)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div><div style={{ color: t.muted, fontSize: 17, fontWeight: 900 }}>KASIR</div><div style={{ marginTop: 6, fontSize: 30, fontWeight: 950 }}>Warkop Pak Haji</div></div>
      <div style={{ borderRadius: 15, padding: "14px 19px", background: t.pale, color: t.tealDark, fontSize: 18, fontWeight: 900 }}>Pesanan baru</div>
    </div>
    <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
      {["Semua", "Minuman", "Makanan"].map((name, i) => <div key={name} style={{ borderRadius: 99, padding: "12px 20px", background: i === 0 ? t.teal : "#F4F1E8", color: i === 0 ? t.white : t.muted, fontSize: 18, fontWeight: 850 }}>{name}</div>)}
    </div>
    <div style={{ display: "flex", gap: 18, marginTop: 21 }}>
      {[["☕", "Kopi pilihan"], ["🍞", "Camilan"]].map(([icon, name]) => (
        <div key={name} style={{ flex: 1, padding: 19, borderRadius: 22, background: "#FAF8F2", display: "flex", alignItems: "center", gap: 17 }}>
          <div style={{ width: 69, height: 69, borderRadius: 19, display: "grid", placeItems: "center", background: t.tan, fontSize: 32 }}>{icon}</div>
          <div style={{ flex: 1 }}><div style={{ fontSize: 21, fontWeight: 900 }}>{name}</div><div style={{ marginTop: 4, color: t.muted, fontSize: 16 }}>Menu warkop</div></div>
          <div style={{ width: 43, height: 43, display: "grid", placeItems: "center", borderRadius: 13, background: t.teal, color: t.white, fontSize: 29, fontWeight: 800 }}>+</div>
        </div>
      ))}
    </div>
    <div style={{ marginTop: 21, padding: 21, borderRadius: 23, background: t.deep, color: t.white }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 900 }}><span>KERANJANG</span><span>01</span></div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 13, fontSize: 24, fontWeight: 900 }}><span>Item pesanan</span><span>•••</span></div>
      <div style={{ marginTop: 15, borderRadius: 14, padding: 13, background: t.teal, textAlign: "center", fontSize: 17, fontWeight: 900 }}>LANJUTKAN KE PEMBAYARAN</div>
    </div>
  </div>
);

const ReceiptPreview: React.FC = () => (
  <div style={{ width: 445, borderRadius: 34, padding: 29, background: t.white, color: t.ink, boxShadow: "0 30px 80px rgba(59,36,22,.17)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: 24, fontWeight: 950 }}>Pembayaran tercatat</div><div style={{ width: 53, height: 53, display: "grid", placeItems: "center", borderRadius: 50, background: t.green, color: t.white, fontSize: 32, fontWeight: 900 }}>✓</div></div>
    <div style={{ marginTop: 18, padding: 20, borderRadius: 21, background: "#F6F4ED", fontSize: 19, color: t.muted, fontWeight: 750 }}>Metode pembayaran<div style={{ marginTop: 8, color: t.ink, fontSize: 24, fontWeight: 900 }}>Tunai</div></div>
    <div style={{ marginTop: 14, padding: 20, borderRadius: 21, background: "#F6F4ED", fontSize: 19, color: t.muted, fontWeight: 750 }}>Struk<div style={{ marginTop: 8, color: t.tealDark, fontSize: 24, fontWeight: 900 }}>Digital siap dibagikan</div></div>
  </div>
);

const Dashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const heights = [82, 126, 98, 161, 118, 145, 105];
  return (
    <div style={{ width: 815, borderRadius: 35, padding: 30, color: t.ink, background: t.white, boxShadow: "0 35px 90px rgba(0,0,0,.2)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div><div style={{ color: t.muted, fontSize: 17, fontWeight: 900 }}>DASHBOARD OWNER</div><div style={{ fontSize: 29, fontWeight: 950, marginTop: 5 }}>Ringkasan usaha</div></div><div style={{ padding: "12px 17px", borderRadius: 15, background: t.pale, color: t.tealDark, fontSize: 17, fontWeight: 900 }}>Periode</div></div>
      <div style={{ display: "flex", gap: 13, marginTop: 20 }}>
        {[["PEMASUKAN", "Tercatat"], ["PENGELUARAN", "Tercatat"], ["LABA", "Ringkasan"]].map(([title, value]) => <div key={title} style={{ flex: 1, padding: 17, borderRadius: 20, background: "#F7F4EC" }}><div style={{ color: t.muted, fontSize: 14, fontWeight: 900 }}>{title}</div><div style={{ marginTop: 8, fontSize: 21, fontWeight: 900 }}>{value}</div></div>)}
      </div>
      <div style={{ marginTop: 19, padding: "20px 23px 17px", borderRadius: 23, background: t.deep, color: t.white }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, fontWeight: 900 }}><span>Tren harian</span><span style={{ color: t.mint, fontSize: 16 }}>Laporan usaha</span></div>
        <div style={{ height: 179, display: "flex", gap: 17, alignItems: "end", marginTop: 14 }}>
          {heights.map((height, i) => <div key={i} style={{ flex: 1, height: height * Math.min(1, Math.max(0.25, (frame - 5 - i * 3) / 18)), borderRadius: "12px 12px 3px 3px", background: i === 3 ? t.orange : t.green }} />)}
        </div>
        <div style={{ height: 2, marginTop: 8, background: "rgba(255,255,255,.22)" }} />
      </div>
    </div>
  );
};

const Scene1: React.FC = () => (
  <Scene duration={81}>
    <div style={{ position: "absolute", top: 90, left: 110 }}><Wordmark /></div>
    <div style={{ position: "absolute", top: 268, left: 130, width: 1030 }}>
      <Reveal delay={2}><Eyebrow>Untuk pemilik warkop</Eyebrow></Reveal>
      <Reveal delay={8}><Headline size={103} style={{ marginTop: 25 }}>{promoScript.hook[0]}</Headline><Headline size={97} color={t.teal} style={{ marginTop: 8 }}>{promoScript.hook[1]}</Headline></Reveal>
      <Reveal delay={20}><Body style={{ marginTop: 28, maxWidth: 960 }}>Pesanan, bon, dan pengeluaran gampang tercecer kalau dicatat manual.</Body></Reveal>
    </div>
    <Reveal delay={15} style={{ position: "absolute", right: 180, bottom: 96 }}><CoffeeCup scale={1.13} /></Reveal>
    <Reveal delay={30} style={{ position: "absolute", right: 600, bottom: 198, rotate: "-5deg" }}><Receipt /></Reveal>
  </Scene>
);

const Scene2: React.FC = () => (
  <Scene duration={107}>
    <div style={{ position: "absolute", top: 112, left: 122, right: 120 }}>
      <Reveal delay={2}><Eyebrow>Tantangan sehari-hari</Eyebrow></Reveal>
      <Reveal delay={8}><Headline size={81} style={{ marginTop: 25 }}>Pencatatan manual mudah terlewat.</Headline></Reveal>
    </div>
    <div style={{ position: "absolute", left: 160, bottom: 166, display: "flex", gap: 24 }}>
      <ProblemIcon index={0} icon="🧾" label={promoScript.problem[0]} />
      <ProblemIcon index={1} icon="✍️" label={promoScript.problem[1]} />
      <ProblemIcon index={2} icon="📒" label={promoScript.problem[2]} />
    </div>
    <div style={{ position: "absolute", right: 165, top: 209, padding: "16px 25px", borderRadius: 18, background: t.orange, color: t.coffee, fontSize: 20, fontWeight: 950, rotate: "4deg" }}>SEHARI-HARI</div>
  </Scene>
);

const Scene3: React.FC = () => (
  <Scene duration={145} dark>
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>
      <Reveal delay={2}><div style={{ width: 130, height: 130, margin: "0 auto", borderRadius: 39, display: "grid", placeItems: "center", background: t.teal, fontSize: 63, boxShadow: "0 0 90px rgba(242,140,40,.34)" }}>☕</div></Reveal>
      <Reveal delay={8}><div style={{ marginTop: 35, color: t.orange, fontSize: 24, fontWeight: 900, letterSpacing: 3 }}>KENALKAN</div><Headline size={92} color={t.cream} style={{ marginTop: 16 }}>{promoScript.reveal.title}</Headline></Reveal>
      <Reveal delay={24}><Body light style={{ margin: "20px auto 0", maxWidth: 1050 }}>{promoScript.reveal.subtitle}</Body></Reveal>
    </div>
  </Scene>
);

const Scene4: React.FC = () => (
  <Scene duration={98} dark>
    <div style={{ position: "absolute", top: 205, left: 125, width: 750 }}>
      <Reveal delay={3}><Eyebrow light>Kasir digital</Eyebrow></Reveal>
      <Reveal delay={10}><Headline size={90} color={t.cream} style={{ marginTop: 28 }}>{promoScript.cashier.title}</Headline></Reveal>
      <Reveal delay={22}><Body light style={{ marginTop: 26, maxWidth: 690 }}>{promoScript.cashier.subtitle}</Body></Reveal>
      <Reveal delay={35}><div style={{ marginTop: 36, padding: "19px 23px", borderRadius: 19, display: "inline-flex", gap: 13, alignItems: "center", background: "rgba(167,243,208,.13)", color: t.mint, fontSize: 21, fontWeight: 850 }}><span style={{ fontSize: 28, color: t.orange }}>✓</span>Menu · keranjang · pembayaran</div></Reveal>
    </div>
    <Reveal delay={13} style={{ position: "absolute", right: 130, bottom: 96 }}><MenuPanel /></Reveal>
  </Scene>
);

const Scene5: React.FC = () => (
  <Scene duration={151}>
    <div style={{ position: "absolute", top: 195, left: 135, width: 830 }}>
      <Reveal delay={3}><Eyebrow>Pembayaran dan struk</Eyebrow></Reveal>
      <Reveal delay={11}><Headline size={87} style={{ marginTop: 29 }}>{promoScript.receipt.title}</Headline></Reveal>
      <Reveal delay={26}><Body style={{ marginTop: 27, maxWidth: 790 }}>{promoScript.receipt.subtitle}</Body></Reveal>
      <Reveal delay={39}><div style={{ marginTop: 35, display: "flex", gap: 12 }}>{["Tunai", "QRIS", "Transfer", "Bon"].map((item, i) => <div key={item} style={{ padding: "13px 19px", borderRadius: 99, background: i === 0 ? t.teal : t.white, color: i === 0 ? t.white : t.tealDark, fontSize: 19, fontWeight: 900 }}>{item}</div>)}</div></Reveal>
    </div>
    <Reveal delay={17} style={{ position: "absolute", right: 180, bottom: 135, rotate: "3deg" }}><ReceiptPreview /></Reveal>
    <Reveal delay={26} style={{ position: "absolute", right: 640, bottom: 110, rotate: "-8deg" }}><Receipt style={{ width: 330 }} /></Reveal>
  </Scene>
);

const Scene6: React.FC = () => (
  <Scene duration={131}>
    <div style={{ position: "absolute", top: 228, left: 135, width: 720 }}>
      <Reveal delay={3}><Eyebrow>Laporan usaha</Eyebrow></Reveal>
      <Reveal delay={12}><Headline size={89} style={{ marginTop: 28 }}>{promoScript.report.title}</Headline></Reveal>
      <Reveal delay={25}><Body style={{ marginTop: 26, maxWidth: 650 }}>{promoScript.report.subtitle}</Body></Reveal>
      <Reveal delay={39}><div style={{ display: "flex", gap: 16, marginTop: 38 }}><Badge text="Pemasukan" /><Badge text="Pengeluaran" /><Badge text="Laba" /></div></Reveal>
    </div>
    <Reveal delay={13} style={{ position: "absolute", right: 135, bottom: 135 }}><Dashboard /></Reveal>
  </Scene>
);

const Badge: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ padding: "14px 19px", borderRadius: 99, background: t.white, color: t.tealDark, fontSize: 19, fontWeight: 900, boxShadow: "0 10px 25px rgba(59,36,22,.08)" }}>✓ &nbsp;{text}</div>
);

const FeatureCard: React.FC<{ icon: string; label: string; index: number }> = ({ icon, label, index }) => (
  <Reveal delay={8 + index * 7}>
    <div style={{ width: 365, padding: "34px 28px", borderRadius: 30, background: t.white, color: t.ink, textAlign: "center", boxShadow: "0 22px 50px rgba(0,0,0,.16)" }}>
      <div style={{ margin: "0 auto 18px", width: 84, height: 84, borderRadius: 27, display: "grid", placeItems: "center", background: t.pale, color: t.teal, fontSize: 42 }}>{icon}</div>
      <div style={{ fontSize: 27, fontWeight: 950 }}>{label}</div>
    </div>
  </Reveal>
);

const Scene7: React.FC = () => (
  <Scene duration={196} dark>
    <div style={{ position: "absolute", top: 140, left: 140, right: 140, textAlign: "center" }}>
      <Reveal delay={3}><Eyebrow light>Dalam satu sistem</Eyebrow></Reveal>
      <Reveal delay={11}><Headline size={78} color={t.cream} style={{ marginTop: 24 }}>Fitur penting untuk warkop.</Headline></Reveal>
    </div>
    <div style={{ position: "absolute", left: 115, right: 115, bottom: 175, display: "flex", justifyContent: "space-between", gap: 20 }}>
      <FeatureCard index={0} icon="🧾" label={promoScript.features[0]} />
      <FeatureCard index={1} icon="📒" label={promoScript.features[1]} />
      <FeatureCard index={2} icon="📊" label={promoScript.features[2]} />
      <FeatureCard index={3} icon="⌗" label={promoScript.features[3]} />
    </div>
  </Scene>
);

const Scene8: React.FC = () => (
  <Scene duration={141}>
    <div style={{ position: "absolute", top: 78, left: 110 }}><Wordmark /></div>
    <div style={{ position: "absolute", top: 250, left: 185, width: 1050 }}>
      <Reveal delay={3}><Eyebrow>Mulai dari catatan yang rapi</Eyebrow></Reveal>
      <Reveal delay={10}><Headline size={100} style={{ marginTop: 27 }}>{promoScript.cta.title}</Headline></Reveal>
      <Reveal delay={22}><div style={{ marginTop: 40, display: "inline-flex", padding: "22px 31px", borderRadius: 19, background: t.orange, color: t.coffee, fontSize: 28, fontWeight: 950, boxShadow: "0 20px 42px rgba(59,36,22,.16)" }}>{promoScript.cta.button} &nbsp;→</div></Reveal>
      <Reveal delay={30}><div style={{ marginTop: 26, color: t.tealDark, fontSize: 23, fontWeight: 900, letterSpacing: 1 }}>{promoScript.cta.url}</div></Reveal>
    </div>
    <Reveal delay={14} style={{ position: "absolute", right: 190, bottom: 165 }}><CoffeeCup scale={1.05} /></Reveal>
  </Scene>
);

export const LandscapePromo: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio
        name="Voice-over"
        src={staticFile("voiceover-indonesian.mp3")}
        playbackRate={1}
        premountFor={fps}
      />
      <Series>
        {/* Cuts follow the verified voiceover sentence starts: 0.00, 2.70, 6.27, 11.10, 14.37, 19.40, 23.77, 30.30, 35.00s. */}
        <Series.Sequence name="Hook" durationInFrames={81} premountFor={fps}><Scene1 /></Series.Sequence>
        <Series.Sequence name="Masalah" durationInFrames={107} premountFor={fps}><Scene2 /></Series.Sequence>
        <Series.Sequence name="Perkenalan" durationInFrames={145} premountFor={fps}><Scene3 /></Series.Sequence>
        <Series.Sequence name="Demo kasir" durationInFrames={98} premountFor={fps}><Scene4 /></Series.Sequence>
        <Series.Sequence name="Pembayaran dan struk" durationInFrames={151} premountFor={fps}><Scene5 /></Series.Sequence>
        <Series.Sequence name="Laporan" durationInFrames={131} premountFor={fps}><Scene6 /></Series.Sequence>
        <Series.Sequence name="Pesanan QR" durationInFrames={196} premountFor={fps}><Scene7 /></Series.Sequence>
        <Series.Sequence name="Ajakan" durationInFrames={141} premountFor={fps}><Scene8 /></Series.Sequence>
      </Series>
    </>
  );
};
