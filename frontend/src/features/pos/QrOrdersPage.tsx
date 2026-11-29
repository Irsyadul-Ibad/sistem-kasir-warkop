import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { formatRupiah } from "../../lib/format";

type QrOrder = {
  id: number;
  code: string;
  table_label: string;
  orderer_name: string | null;
  status: string;
  total: number;
  payment_type: string | null;
  created_at: string;
  items: { menu_name: string; qty: number; note: string | null; line_total: number }[];
};
type Collection = { data: QrOrder[] };
const statusLabel: Record<string, string> = { menunggu_pembayaran: "Menunggu bayar", dibayar: "Sudah dibayar", diproses: "Sedang dibuat", siap: "Siap diantar" };
const nextStatus: Record<string, string> = { dibayar: "diproses", diproses: "siap", siap: "selesai" };
const nextLabel: Record<string, string> = { dibayar: "Mulai proses", diproses: "Tandai siap", siap: "Tandai selesai" };

export default function QrOrdersPage() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["qr-order-queue"],
    queryFn: async () => (await api.get<Collection>("/orders/queue")).data.data,
    refetchInterval: 8_000,
  });
  const advance = useMutation({
    mutationFn: async ({ order, status }: { order: QrOrder; status: string }) => api.patch(`/orders/${order.id}/status`, { status }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["qr-order-queue"] }),
  });

  return <main className="mx-auto min-h-screen max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="font-semibold text-muted">Kasir & dapur</p><h1 className="mt-1 text-3xl font-extrabold">Pesanan QR meja</h1><p className="mt-2 text-sm text-muted">Daftar diperbarui otomatis setiap beberapa detik.</p></div><Link to="/kasir" className="h-11 rounded-xl border border-line bg-white px-4 py-3 text-sm font-bold">Kembali ke kasir</Link></header>
    {query.isError && <div role="alert" className="mt-6 rounded-2xl bg-red-50 p-5 text-sm font-semibold text-red-800">Antrean pesanan belum bisa dimuat. Periksa koneksi lalu coba lagi.</div>}
    {query.isLoading ? <p className="mt-8 text-muted">Memuat pesanan…</p> : query.data?.length === 0 ? <p className="mt-8 rounded-2xl border border-line bg-white p-10 text-center text-muted">Belum ada pesanan QR yang menunggu.</p> : <section className="mt-6 space-y-4">
      {query.data?.map((order) => <article key={order.id} className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-sm font-bold text-brand">{order.code}</p><h2 className="mt-1 text-2xl font-extrabold">{order.table_label}</h2><p className="mt-1 text-sm text-muted">{order.orderer_name || "Pelanggan"} · {new Date(order.created_at).toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" })}</p></div>
          <div className="text-right"><span className={`inline-block rounded-full px-3 py-1 text-sm font-extrabold ${order.status === "menunggu_pembayaran" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800"}`}>{statusLabel[order.status] ?? order.status}</span>{order.payment_type && <p className="mt-1 text-xs text-muted">Midtrans · {order.payment_type}</p>}</div>
        </div>
        <div className="mt-4 divide-y divide-line border-y border-line">
          {order.items.map((item, index) => <div key={`${item.menu_name}-${index}`} className="flex justify-between gap-3 py-3"><div><p className="font-bold">{item.qty} × {item.menu_name}</p>{item.note && <p className="text-sm text-muted">Catatan: {item.note}</p>}</div><p className="shrink-0 font-semibold">{formatRupiah(item.line_total)}</p></div>)}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-lg font-extrabold">Total {formatRupiah(order.total)}</p>{nextStatus[order.status] && <button onClick={() => advance.mutate({ order, status: nextStatus[order.status] })} disabled={advance.isPending} className="h-11 rounded-xl bg-brand px-5 font-extrabold text-white disabled:opacity-50">{nextLabel[order.status]}</button>}</div>
      </article>)}
    </section>}
  </main>;
}
