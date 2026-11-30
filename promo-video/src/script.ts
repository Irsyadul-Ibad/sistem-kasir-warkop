export type CarouselSlideCopy = {
  readonly eyebrow: string;
  readonly title: readonly string[];
  readonly description: string;
};

export const carouselCopy = {
  hook: {
    eyebrow: "Buat pemilik warkop",
    title: ["Warkop ramai…", "catatan ikut", "ramai?"] as const,
    description: "Pesanan, bon, dan pengeluaran mudah tercecer kalau hanya mengandalkan ingatan.",
  },
  cashier: {
    eyebrow: "01 · Kasir digital",
    title: ["Catat pesanan", "dalam satu", "alur." ] as const,
    description: "Pilih menu, atur pesanan, lalu catat pembayarannya.",
  },
  records: {
    eyebrow: "02 · Catatan usaha",
    title: ["Uang masuk", "dan keluar", "lebih jelas." ] as const,
    description: "Catat pengeluaran, lacak bon, dan lihat ringkasan laporan usaha.",
  },
  qr: {
    eyebrow: "03 · QR meja",
    title: ["Pelanggan pesan", "lewat QR meja." ] as const,
    description: "Pesanan masuk ke antrean kasir untuk dikonfirmasi dan dibayar di kasir.",
  },
} satisfies Record<string, CarouselSlideCopy>;

export const promoScript = {
  hook: ["Warkop ramai…", "catatan masih manual?"],
  problem: ["Nota tercecer.", "Salah hitung.", "Bon lupa dicatat."],
  reveal: {
    title: "Sistem Kasir Warkop",
    subtitle: "Kasir digital simpel untuk warkop dan kedai kopi.",
  },
  cashier: {
    title: "Pesanan tercatat rapi.",
    subtitle: "Pilih menu, atur keranjang, dan catat pembayaran.",
  },
  receipt: {
    title: "Total dan kembalian dihitung otomatis.",
    subtitle: "Simpan struk digital untuk riwayat transaksi.",
  },
  report: {
    title: "Lihat ringkasan usaha harian.",
    subtitle: "Pantau pemasukan, pengeluaran, dan laba dalam laporan.",
  },
  features: ["Kasir digital", "Bon tercatat", "Laporan usaha", "QR meja"],
  cta: {
    title: "Rapikan catatan warkopmu.",
    button: "Coba Sistem Kasir Warkop",
    url: "namadomain.com",
  },
} as const;
