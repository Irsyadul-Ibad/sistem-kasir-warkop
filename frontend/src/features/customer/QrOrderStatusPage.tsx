import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import { formatRupiah } from "../../lib/format";

type Order = {
  code: string;
  table_label: string;
  status: string;
  total: number;
  payment_url?: string;
  payment_type?: string | null;
  items: { menu_name: string; qty: number; note?: string | null; line_total: number }[];
};
const statusText: Record<string, string> = {
  menunggu_pembayaran: "Menunggu pembayaran Midtrans",
  dibayar: "Pembayaran berhasil · pesanan diterima",
  diproses: "Pesanan sedang disiapkan",
  siap: "Pesanan siap diantar",
  selesai: "Pesanan selesai",
  pembayaran_gagal: "Pembayaran gagal atau dibatalkan",
  kedaluwarsa: "Waktu pembayaran habis",
};

export default function QrOrderStatusPage() {
  const { code = "" } = useParams();
  const query = useQuery({
    queryKey: ["public-order", code],
    queryFn: async () => (await axios.get<{ data: Order }>(`/api/public/orders/${code}`)).data.data,
    refetchInterval: (current) => current.state.data?.status === "menunggu_pembayaran" ? 10_000 : false,
    retry: false,
  });
  const order = query.data;

  return <main className="min-h-screen bg-ground px-4 py-8">
    <section className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-6 sm:p-8">
      <p className="text-sm font-bold uppercase tracking-widest text-brand">Warkop Pak Haji</p>
      <h1 className="mt-2 text-2xl font-extrabold">Status pesanan</h1>
      {query.isLoading ? <p className="mt-6 text-muted">Memeriksa pembayaran…</p> : query.isError || !order ? <div role="alert" className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800">Status pesanan belum dapat dimuat. Muat ulang halaman sebentar lagi.</div> : <>
        <div className="mt-5 rounded-2xl bg-slate-50 p-4">
          <p className="font-bold">{order.table_label} · {order.code}</p>
          <p className={`mt-2 font-extrabold ${order.status === "dibayar" || order.status === "diproses" || order.status === "siap" || order.status === "selesai" ? "text-emerald-700" : "text-amber-800"}`}>{statusText[order.status] ?? order.status}</p>
          {order.payment_type && <p className="mt-1 text-sm text-muted">Metode: {order.payment_type}</p>}
        </div>
        <div className="mt-5 divide-y divide-line border-y border-line">
          {order.items.map((item, index) => <div key={`${item.menu_name}-${index}`} className="flex justify-between gap-3 py-3">
            <div><p className="font-bold">{item.qty} × {item.menu_name}</p>{item.note && <p className="text-sm text-muted">{item.note}</p>}</div>
            <p className="shrink-0 font-semibold">{formatRupiah(item.line_total)}</p>
          </div>)}
        </div>
        <div className="mt-4 flex justify-between text-lg font-extrabold"><span>Total</span><span>{formatRupiah(order.total)}</span></div>
        {order.status === "menunggu_pembayaran" && order.payment_url && <a href={order.payment_url} className="mt-5 grid h-12 place-items-center rounded-xl bg-brand font-extrabold text-white">Lanjutkan pembayaran Midtrans</a>}
        {order.status === "pembayaran_gagal" && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Silakan pesan ulang dari QR meja untuk membuat pembayaran baru.</p>}
      </>}
      <Link to="/pelanggan" className="mt-5 block text-center text-sm font-bold text-brand">Lihat menu</Link>
    </section>
  </main>;
}
