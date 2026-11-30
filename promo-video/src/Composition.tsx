import {
  Composition,
  Easing,
  interpolate,
  Series,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const C = {
  ink: "#102627",
  deep: "#081b1d",
  teal: "#0f766e",
  mint: "#a7f3d0",
  cream: "#fff8e9",
  paper: "#f7f3e8",
  muted: "#a9b9b2",
  line: "#d8e1d8",
  amber: "#e5a753",
  brown: "#603d28",
};

const ease = Easing.bezier(0.16, 1, 0.3, 1);

const springIn = (frame: number, fps: number, delay = 0) =>
  spring({
    frame,
    fps,
    delay,
    config: { damping: 20, stiffness: 125, mass: 0.8 },
  });

const revealStyle = (
  frame: number,
  fps: number,
  delay = 0,
): React.CSSProperties => {
  const progress = springIn(frame, fps, delay);
  return {
    opacity: progress,
    translate: `0px ${interpolate(progress, [0, 1], [42, 0])}px`,
  };
};

const Backdrop: React.FC<{ warm?: boolean }> = ({ warm = false }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 540], [-24, 24], {
    extrapolateRight: "clamp",
  });

  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: warm
            ? `radial-gradient(ellipse at 50% 22%, #28554a 0%, ${C.ink} 48%, ${C.deep} 100%)`
            : `radial-gradient(ellipse at 50% 12%, #17473f 0%, ${C.ink} 46%, ${C.deep} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 660,
          height: 660,
          borderRadius: "50%",
          left: -280 + drift,
          top: 410,
          background: "#d39347",
          opacity: 0.12,
          filter: "blur(100px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 740,
          height: 740,
          borderRadius: "50%",
          right: -370 - drift,
          bottom: 220,
          background: "#14b8a6",
          opacity: 0.12,
          filter: "blur(115px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          opacity: 0.12,
        }}
      />
    </>
  );
};

const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <div style={{ ...revealStyle(frame, fps, delay), ...style }}>{children}</div>;
};

const Eyebrow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      border: "1px solid rgba(167,243,208,0.28)",
      borderRadius: 999,
      background: "rgba(15,118,110,0.22)",
      color: C.mint,
      padding: "15px 22px",
      fontSize: 23,
      fontWeight: 800,
      letterSpacing: 2.5,
      textTransform: "uppercase",
    }}
  >
    <span
      style={{
        width: 11,
        height: 11,
        borderRadius: "50%",
        background: C.amber,
        boxShadow: `0 0 18px ${C.amber}`,
      }}
    />
    {children}
  </div>
);

const Headline: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size = 84, color = C.cream, style }) => (
  <div
    style={{
      color,
      fontSize: size,
      fontWeight: 900,
      letterSpacing: -4,
      lineHeight: 1.02,
      ...style,
    }}
  >
    {children}
  </div>
);

const Caption: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div
    style={{
      color: C.muted,
      fontSize: 40,
      fontWeight: 500,
      lineHeight: 1.35,
      ...style,
    }}
  >
    {children}
  </div>
);

const SceneFrame: React.FC<{
  children: React.ReactNode;
  warm?: boolean;
  duration: number;
}> = ({ children, warm, duration }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12, duration - 10, duration], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        opacity,
        backgroundColor: C.deep,
        color: C.cream,
        fontFamily:
          'Inter, "Segoe UI", ui-sans-serif, system-ui, -apple-system, sans-serif',
      }}
    >
      <Backdrop warm={warm} />
      {children}
    </div>
  );
};

const CoffeeCup: React.FC<{ size?: number }> = ({ size = 240 }) => {
  const frame = useCurrentFrame();
  const float = interpolate(frame, [0, 40, 80], [0, -10, 0], {
    extrapolateRight: "extend",
  });
  return (
    <div style={{ width: size, height: size + 32, position: "relative", translate: `0px ${float}px` }}>
      <svg width={size} height={size + 32} viewBox="0 0 240 272" fill="none">
        <path d="M55 79h132l-13 151H68L55 79Z" fill="#F7F3E8" />
        <path d="M59 105h126l-2 24H61l-2-24Z" fill="#9A5E35" />
        <path d="M187 105h20c19 0 22 41-3 49h-22" stroke="#F7F3E8" strokeWidth="14" strokeLinecap="round" />
        <path d="M76 231h100" stroke="#D8E1D8" strokeWidth="9" strokeLinecap="round" />
        <path d="M91 61c-16-18 17-25 1-46M127 59c-16-18 17-25 1-46M162 61c-16-18 17-25 1-46" stroke="#E5A753" strokeWidth="7" strokeLinecap="round" />
        <circle cx="120" cy="163" r="27" fill="#0F766E" />
        <path d="M106 163h28M120 149v28" stroke="#A7F3D0" strokeWidth="6" strokeLinecap="round" />
      </svg>
    </div>
  );
};

const Icon: React.FC<{ kind: "receipt" | "qr" | "wallet" | "chart"; size?: number }> = ({
  kind,
  size = 36,
}) => {
  const paths = {
    receipt: <><path d="M7 3h10v18l-2.5-1.8L12 21l-2.5-1.8L7 21V3Z" /><path d="M9 8h6M9 12h6" /></>,
    qr: <><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z" /><path d="M14 14h3v3h-3zM19 14h2v2M19 19h2v2M14 19v2" /></>,
    wallet: <><rect x="3" y="6" width="18" height="14" rx="3" /><path d="M3 10h18M16 15h2" /></>,
    chart: <><path d="M4 20V11M10 20V5M16 20v-7M22 20H2" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[kind]}
    </svg>
  );
};

const MiniTag: React.FC<{ children: React.ReactNode; active?: boolean }> = ({
  children,
  active = false,
}) => (
  <div
    style={{
      flex: 1,
      borderRadius: 15,
      padding: "13px 8px",
      textAlign: "center",
      fontSize: 18,
      fontWeight: 800,
      color: active ? "white" : "#50615c",
      background: active ? C.teal : "#edf1e9",
    }}
  >
    {children}
  </div>
);

const PhoneShell: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div
    style={{
      width: 620,
      height: 830,
      borderRadius: 48,
      border: "12px solid #203737",
      background: C.paper,
      boxShadow: "0 42px 120px rgba(0,0,0,0.42), 0 0 0 2px rgba(247,243,232,0.18)",
      overflow: "hidden",
      ...style,
    }}
  >
    <div style={{ height: 32, width: 120, borderRadius: 999, background: "#203737", margin: "0 auto", position: "relative", top: 8 }} />
    {children}
  </div>
);

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardProgress = springIn(frame, fps, 14);
  const rotate = interpolate(cardProgress, [0, 1], [8, 0]);

  return (
    <SceneFrame duration={105} warm>
      <div style={{ position: "absolute", top: 118, left: 84 }}>
        <Reveal delay={2}><Eyebrow>Untuk pemilik warkop</Eyebrow></Reveal>
      </div>
      <div style={{ position: "absolute", top: 330, left: 84, right: 64 }}>
        <Reveal delay={8}>
          <Headline size={94}>Warkop makin</Headline>
          <Headline size={116} color={C.amber} style={{ marginTop: 10 }}>ramai?</Headline>
        </Reveal>
        <Reveal delay={18}>
          <Caption style={{ marginTop: 28, maxWidth: 790 }}>
            Catatan transaksi jangan ikut berantakan.
          </Caption>
        </Reveal>
      </div>
      <div
        style={{
          position: "absolute",
          left: 65,
          right: 65,
          bottom: 170,
          height: 360,
          borderRadius: 36,
          padding: 34,
          background: "linear-gradient(135deg, rgba(255,248,233,0.96), rgba(231,218,194,0.94))",
          color: C.ink,
          boxShadow: "0 34px 100px rgba(0,0,0,0.34)",
          opacity: cardProgress,
          scale: interpolate(cardProgress, [0, 1], [0.9, 1]),
          rotate: `${rotate}deg`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ width: 440 }}>
          <div style={{ color: C.teal, fontSize: 22, fontWeight: 900, letterSpacing: 2 }}>CATATAN HARI INI</div>
          <div style={{ color: C.ink, fontSize: 43, fontWeight: 900, marginTop: 16 }}>Semua dalam satu alur.</div>
          <div style={{ display: "flex", gap: 12, marginTop: 26, alignItems: "center" }}>
            <span style={{ width: 14, height: 14, borderRadius: 50, background: C.teal }} />
            <span style={{ fontSize: 23, fontWeight: 700, color: "#53635d" }}>Transaksi tercatat rapi</span>
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 17, alignItems: "center" }}>
            <span style={{ width: 14, height: 14, borderRadius: 50, background: C.amber }} />
            <span style={{ fontSize: 23, fontWeight: 700, color: "#53635d" }}>Bon dan pengeluaran terpantau</span>
          </div>
        </div>
        <div style={{ transform: "scale(0.72)" }}><CoffeeCup size={205} /></div>
      </div>
    </SceneFrame>
  );
};

const TransactionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = springIn(frame, fps, 16);

  return (
    <SceneFrame duration={120}>
      <div style={{ position: "absolute", top: 128, left: 84, right: 84 }}>
        <Reveal delay={3}><Eyebrow><Icon kind="receipt" size={24} /> Kasir digital</Eyebrow></Reveal>
        <Reveal delay={10}>
          <Headline size={78} style={{ marginTop: 36 }}>Transaksi lebih</Headline>
          <Headline size={90} color={C.mint}>tertata.</Headline>
        </Reveal>
        <Reveal delay={18}>
          <Caption style={{ marginTop: 20, maxWidth: 840 }}>
            Pesanan, total, dan pembayaran tercatat dalam satu alur.
          </Caption>
        </Reveal>
      </div>
      <PhoneShell style={{ position: "absolute", left: 230, bottom: -128, opacity: card, translate: `0px ${interpolate(card, [0, 1], [80, 0])}px` }}>
        <div style={{ padding: "36px 34px 30px", marginTop: 22, color: C.ink }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: "#75817b", fontSize: 18, fontWeight: 700 }}>Kasir</div>
              <div style={{ fontSize: 31, fontWeight: 900, marginTop: 4 }}>Warkop Pak Haji</div>
            </div>
            <div style={{ width: 54, height: 54, borderRadius: 18, background: "#d6eee5", display: "grid", placeItems: "center", color: C.teal }}>
              <Icon kind="wallet" size={29} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 28 }}>
            <MiniTag active>Semua</MiniTag><MiniTag>Minuman</MiniTag><MiniTag>Makanan</MiniTag>
          </div>
          <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 18, padding: 19, borderRadius: 22, background: "white", boxShadow: "0 9px 30px rgba(16,38,39,0.06)" }}>
            <div style={{ width: 76, height: 76, borderRadius: 18, display: "grid", placeItems: "center", fontSize: 42, background: "#f1dfc0" }}>☕</div>
            <div style={{ flex: 1 }}><div style={{ fontSize: 24, fontWeight: 900 }}>Kopi pilihan</div><div style={{ marginTop: 7, fontSize: 18, color: "#7b8881" }}>Menu warkop</div></div>
            <div style={{ width: 48, height: 48, borderRadius: 14, display: "grid", placeItems: "center", background: C.teal, color: "white", fontSize: 30, fontWeight: 700 }}>+</div>
          </div>
          <div style={{ marginTop: 15, display: "flex", alignItems: "center", gap: 18, padding: 19, borderRadius: 22, background: "white", boxShadow: "0 9px 30px rgba(16,38,39,0.06)" }}>
            <div style={{ width: 76, height: 76, borderRadius: 18, display: "grid", placeItems: "center", fontSize: 40, background: "#e1eee7" }}>🍞</div>
            <div style={{ flex: 1 }}><div style={{ fontSize: 24, fontWeight: 900 }}>Camilan</div><div style={{ marginTop: 7, fontSize: 18, color: "#7b8881" }}>Menu warkop</div></div>
            <div style={{ width: 48, height: 48, borderRadius: 14, display: "grid", placeItems: "center", background: C.teal, color: "white", fontSize: 30, fontWeight: 700 }}>+</div>
          </div>
          <div style={{ marginTop: 22, padding: 20, borderRadius: 22, background: "#eaf4ef" }}>
            <div style={{ fontSize: 17, color: "#6d7d75", fontWeight: 700 }}>METODE PEMBAYARAN</div>
            <div style={{ display: "flex", gap: 10, marginTop: 13 }}>
              <MiniTag active>Tunai</MiniTag><MiniTag>QRIS</MiniTag><MiniTag>Transfer</MiniTag><MiniTag>Bon</MiniTag>
            </div>
          </div>
        </div>
      </PhoneShell>
      <div style={{ position: "absolute", right: 72, bottom: 250, padding: "20px 25px", borderRadius: 20, background: C.amber, color: C.ink, fontSize: 23, fontWeight: 900, boxShadow: "0 16px 40px rgba(0,0,0,0.25)", opacity: card, rotate: "-4deg" }}>
        + Pesanan baru
      </div>
    </SceneFrame>
  );
};

const RecordsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dashboard = springIn(frame, fps, 18);
  const barHeight = interpolate(frame, [15, 85], [48, 232], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

  return (
    <SceneFrame duration={120} warm>
      <div style={{ position: "absolute", top: 138, left: 84, right: 84 }}>
        <Reveal delay={3}><Eyebrow><Icon kind="chart" size={24} /> Catatan usaha</Eyebrow></Reveal>
        <Reveal delay={10}>
          <Headline size={74} style={{ marginTop: 36 }}>Pengeluaran &amp; bon</Headline>
          <Headline size={88} color={C.amber}>ikut tercatat.</Headline>
        </Reveal>
        <Reveal delay={18}>
          <Caption style={{ marginTop: 20, maxWidth: 800 }}>
            Telusuri catatan harian dan lihat ringkasan usaha.
          </Caption>
        </Reveal>
      </div>
      <div style={{ position: "absolute", left: 64, right: 64, bottom: 170, opacity: dashboard, scale: interpolate(dashboard, [0, 1], [0.94, 1]) }}>
        <div style={{ borderRadius: 36, padding: 30, background: C.paper, color: C.ink, boxShadow: "0 42px 100px rgba(0,0,0,0.34)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div><div style={{ fontSize: 19, color: "#77847c", fontWeight: 800 }}>DASHBOARD OWNER</div><div style={{ fontSize: 35, fontWeight: 900, marginTop: 6 }}>Ringkasan usaha</div></div>
            <div style={{ padding: "12px 18px", borderRadius: 15, background: "#e1eee7", color: C.teal, fontSize: 18, fontWeight: 900 }}>Periode</div>
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 25 }}>
            <div style={{ flex: 1, padding: 22, borderRadius: 23, background: "white" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", color: C.teal }}><Icon kind="receipt" size={26} /><span style={{ fontSize: 19, color: "#66756e", fontWeight: 800 }}>Transaksi</span></div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 16 }}>Riwayat tercatat</div>
            </div>
            <div style={{ flex: 1, padding: 22, borderRadius: 23, background: "white" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", color: C.brown }}><Icon kind="wallet" size={26} /><span style={{ fontSize: 19, color: "#66756e", fontWeight: 800 }}>Pengeluaran</span></div>
              <div style={{ fontSize: 24, fontWeight: 900, marginTop: 16 }}>Catatan tersimpan</div>
            </div>
          </div>
          <div style={{ marginTop: 17, padding: 22, borderRadius: 23, background: "white" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 900 }}>Tren pemasukan</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#77847c" }}>Grafik laporan</div>
            </div>
            <div style={{ height: 185, display: "flex", gap: 20, alignItems: "end", marginTop: 14, padding: "0 12px" }}>
              {[0.56, 0.82, 0.65, 1, 0.74, 0.9, 0.68].map((height, i) => (
                <div key={i} style={{ flex: 1, height: barHeight * height, borderRadius: "14px 14px 5px 5px", background: i === 3 ? C.amber : "#8ac8b4", opacity: interpolate(frame, [10 + i * 5, 35 + i * 5], [0.3, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
              ))}
            </div>
            <div style={{ height: 2, background: "#e4e9e0", marginTop: 4 }} />
          </div>
        </div>
        <div style={{ position: "absolute", right: 14, top: 265, padding: "19px 22px", borderRadius: 20, background: C.teal, color: "white", display: "flex", alignItems: "center", gap: 13, boxShadow: "0 20px 45px rgba(0,0,0,0.25)" }}>
          <Icon kind="wallet" size={28} /><span style={{ fontSize: 21, fontWeight: 900 }}>Bon berjalan</span>
        </div>
      </div>
    </SceneFrame>
  );
};

const QrPattern: React.FC = () => {
  const squares = [
    [0, 0, 5, 5], [8, 0, 2, 2], [12, 0, 2, 4], [17, 0, 5, 5],
    [0, 8, 2, 2], [4, 8, 4, 3], [10, 7, 3, 2], [16, 8, 2, 3], [20, 8, 2, 2],
    [0, 12, 5, 2], [7, 11, 2, 5], [11, 12, 4, 2], [18, 12, 4, 2],
    [0, 17, 5, 5], [7, 18, 3, 2], [12, 17, 2, 5], [16, 18, 2, 2], [20, 17, 2, 5],
  ];
  return (
    <div style={{ width: 238, height: 238, padding: 15, display: "grid", gridTemplateColumns: "repeat(22, 1fr)", gridTemplateRows: "repeat(22, 1fr)", background: "white", borderRadius: 16, gap: 1 }}>
      {squares.map(([col, row, width, height], i) => (
        <div key={i} style={{ gridColumn: `${col + 1} / span ${width}`, gridRow: `${row + 1} / span ${height}`, background: C.ink, borderRadius: i % 3 === 0 ? 2 : 0 }} />
      ))}
      <div style={{ gridColumn: "10 / span 4", gridRow: "9 / span 4", background: C.teal, borderRadius: 5 }} />
    </div>
  );
};

const QrScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const qr = springIn(frame, fps, 12);
  const queue = springIn(frame, fps, 34);

  return (
    <SceneFrame duration={105}>
      <div style={{ position: "absolute", top: 130, left: 84, right: 84 }}>
        <Reveal delay={3}><Eyebrow><Icon kind="qr" size={25} /> Pesanan QR meja</Eyebrow></Reveal>
        <Reveal delay={10}>
          <Headline size={78} style={{ marginTop: 36 }}>Pelanggan bisa</Headline>
          <Headline size={92} color={C.mint}>pesan lewat QR.</Headline>
        </Reveal>
        <Reveal delay={19}>
          <Caption style={{ marginTop: 20, maxWidth: 850 }}>
            Pesanan meja masuk ke antrean kasir untuk dikonfirmasi.
          </Caption>
        </Reveal>
      </div>
      <div style={{ position: "absolute", left: 74, bottom: 150, width: 360, height: 385, borderRadius: 34, padding: 26, background: C.paper, color: C.ink, boxShadow: "0 35px 85px rgba(0,0,0,0.35)", opacity: qr, scale: interpolate(qr, [0, 1], [0.88, 1]), rotate: "-3deg" }}>
        <div style={{ display: "flex", gap: 13, alignItems: "center", marginBottom: 17 }}>
          <div style={{ width: 48, height: 48, borderRadius: 15, background: "#d9eee5", display: "grid", placeItems: "center", color: C.teal }}><Icon kind="qr" size={27} /></div>
          <div><div style={{ fontSize: 20, fontWeight: 900 }}>Menu meja</div><div style={{ fontSize: 16, color: "#74827b", marginTop: 4 }}>Pindai untuk melihat menu</div></div>
        </div>
        <div style={{ display: "grid", placeItems: "center", padding: 12, background: "white", borderRadius: 22 }}><QrPattern /></div>
        <div style={{ marginTop: 17, textAlign: "center", color: C.teal, fontSize: 18, fontWeight: 900, letterSpacing: 1 }}>PESAN TANPA LOGIN</div>
      </div>
      <div style={{ position: "absolute", right: 64, bottom: 218, width: 540, padding: 28, borderRadius: 30, background: "#f7f3e8", color: C.ink, boxShadow: "0 35px 85px rgba(0,0,0,0.38)", opacity: queue, translate: `0px ${interpolate(queue, [0, 1], [70, 0])}px` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div><div style={{ fontSize: 18, color: "#728079", fontWeight: 800 }}>ANTREAN KASIR</div><div style={{ fontSize: 30, fontWeight: 900, marginTop: 5 }}>Pesanan QR</div></div>
          <div style={{ width: 56, height: 56, borderRadius: 18, background: "#dcefe6", color: C.teal, display: "grid", placeItems: "center" }}><Icon kind="receipt" size={30} /></div>
        </div>
        <div style={{ marginTop: 23, borderRadius: 21, background: "white", padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div><div style={{ fontSize: 24, fontWeight: 900 }}>Pesanan meja</div><div style={{ marginTop: 7, color: "#77847c", fontSize: 18 }}>Dikirim dari QR meja</div></div>
            <div style={{ width: 14, height: 14, borderRadius: 50, background: C.amber, boxShadow: `0 0 16px ${C.amber}` }} />
          </div>
          <div style={{ marginTop: 16, display: "inline-flex", padding: "10px 15px", borderRadius: 13, background: "#fff2d9", color: "#795225", fontSize: 17, fontWeight: 900 }}>Menunggu konfirmasi</div>
        </div>
      </div>
    </SceneFrame>
  );
};

const EndScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hero = springIn(frame, fps, 7);
  const pulse = interpolate(frame, [0, 45, 90], [1, 1.035, 1], {
    extrapolateRight: "extend",
    easing: ease,
  });

  return (
    <SceneFrame duration={90} warm>
      <div style={{ position: "absolute", top: 140, left: 84, right: 84, textAlign: "center" }}>
        <Reveal delay={2}><Eyebrow><Icon kind="wallet" size={24} /> Sistem kasir warkop</Eyebrow></Reveal>
      </div>
      <div style={{ position: "absolute", top: 340, left: 70, right: 70, textAlign: "center", opacity: hero, scale: pulse }}>
        <Headline size={91}>Kelola warkop</Headline>
        <Headline size={104} color={C.amber}>lebih tertata.</Headline>
        <Caption style={{ margin: "28px auto 0", maxWidth: 820 }}>
          Transaksi, pengeluaran, bon, dan pesanan QR dalam satu sistem.
        </Caption>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 405, display: "flex", justifyContent: "center", alignItems: "end", gap: 28, opacity: hero, scale: interpolate(hero, [0, 1], [0.82, 1]) }}>
        <div style={{ width: 156, height: 178, borderRadius: 30, background: "linear-gradient(155deg, #f7f3e8 0%, #d7e8de 100%)", boxShadow: "0 25px 65px rgba(0,0,0,0.28)", display: "grid", placeItems: "center", color: C.teal, rotate: "-8deg" }}><Icon kind="receipt" size={68} /></div>
        <div style={{ width: 190, height: 220, borderRadius: 34, background: "linear-gradient(155deg, #fff8e9 0%, #d7e8de 100%)", boxShadow: "0 30px 75px rgba(0,0,0,0.3)", display: "grid", placeItems: "center", color: C.teal, rotate: "2deg" }}><Icon kind="chart" size={84} /></div>
        <div style={{ width: 156, height: 178, borderRadius: 30, background: "linear-gradient(155deg, #f7f3e8 0%, #d7e8de 100%)", boxShadow: "0 25px 65px rgba(0,0,0,0.28)", display: "grid", placeItems: "center", color: C.teal, rotate: "8deg" }}><Icon kind="qr" size={68} /></div>
      </div>
      <div style={{ position: "absolute", bottom: 155, left: 110, right: 110, padding: "25px 28px", borderRadius: 24, background: C.teal, color: "white", textAlign: "center", fontSize: 44, lineHeight: 1.12, fontWeight: 900, letterSpacing: 0.3, boxShadow: "0 22px 55px rgba(0,0,0,0.28)", opacity: hero, translate: `0px ${interpolate(hero, [0, 1], [42, 0])}px` }}>
        Kenali fiturnya, rapikan catatannya.
      </div>
    </SceneFrame>
  );
};

const PromoVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <Series>
      <Series.Sequence name="Hook" durationInFrames={105} premountFor={fps}>
        <HookScene />
      </Series.Sequence>
      <Series.Sequence name="Kasir digital" durationInFrames={120} premountFor={fps}>
        <TransactionScene />
      </Series.Sequence>
      <Series.Sequence name="Catatan usaha" durationInFrames={120} premountFor={fps}>
        <RecordsScene />
      </Series.Sequence>
      <Series.Sequence name="Pesanan QR" durationInFrames={105} premountFor={fps}>
        <QrScene />
      </Series.Sequence>
      <Series.Sequence name="Penutup" durationInFrames={90} premountFor={fps}>
        <EndScene />
      </Series.Sequence>
    </Series>
  );
};

export const MyComposition = () => (
  <Composition
    id="KasirWarkopPromo"
    component={PromoVideo}
    durationInFrames={540}
    fps={30}
    width={1080}
    height={1920}
  />
);
