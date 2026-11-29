import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useParams } from "react-router-dom";
import { formatRupiah } from "../../lib/format";
import type { Menu } from "../../store/cart";

type MenuResponse = { table: { label: string }; menus: Menu[] };
type OrderResponse = { data: { code: string; payment_url: string } };
type Line = { menu: Menu; qty: number; note: string };

function createUuid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const value = Math.floor(Math.random() * 16);
    return (char === "x" ? value : (value & 0x3) | 0x8).toString(16);
  });
}

function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) return error.response?.data?.message ?? "Pesanan belum bisa dikirim.";
  return "Pesanan belum bisa dikirim.";
}

export default function QrOrderPage() {
  const { token = "" } = useParams();
  const [lines, setLines] = useState<Line[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Semua");
  const clientUuid = useRef(createUuid());
  const menuQuery = useQuery({
    queryKey: ["qr-menu", token],
    queryFn: async () => (await axios.get<MenuResponse>(`/api/public/m/${token}/menu`)).data,
    retry: false,
  });
  const menus = menuQuery.data?.menus ?? [];
  const categories = useMemo(() => ["Semua", ...new Set(menus.map((menu) => menu.category.name))], [menus]);
  const visibleMenus = category === "Semua" ? menus : menus.filter((menu) => menu.category.name === category);
  const total = lines.reduce((sum, line) => sum + line.menu.price * line.qty, 0);

  function setQty(menu: Menu, amount: number) {
    setLines((current) => {
      const existing = current.find((line) => line.menu.id === menu.id);
      if (!existing && amount > 0) return [...current, { menu, qty: amount, note: "" }];
      return current.map((line) => line.menu.id === menu.id ? { ...line, qty: Math.max(0, Math.min(99, amount)) } : line)
        .filter((line) => line.qty > 0);
    });
  }

  const orderMutation = useMutation({
    mutationFn: async () => {
      const response = await axios.post<OrderResponse>(`/api/public/m/${token}/orders`, {
        client_uuid: clientUuid.current,
        ...(name.trim() ? { orderer_name: name.trim() } : {}),
        items: lines.map(({ menu, qty, note }) => ({
          menu_id: menu.id,
          qty,
          ...(note.trim() ? { note: note.trim() } : {}),
        })),
      });
      return response.data.data;
    },
    onSuccess: (order) => window.location.assign(order.payment_url),
    onError: (error) => {
      if (axios.isAxiosError(error) && [409, 502].includes(error.response?.status ?? 0)) {
        clientUuid.current = createUuid();
      }
    },
  });

  if (menuQuery.isLoading) return <main className="grid min-h-screen place-items-center p-6 text-muted">Memuat menu meja…</main>;
  if (menuQuery.isError || !menuQuery.data) return (
    <main className="grid min-h-screen place-items-center bg-ground p-6">
      <section className="max-w-md rounded-3xl bg-white p-7 text-center shadow-sm">
        <h1 className="text-xl font-extrabold">QR meja tidak tersedia</h1>
        <p className="mt-2 text-muted">Meja mungkin sedang dinonaktifkan atau tautan QR sudah diganti.</p>
      </section>
    </main>
  );

  return (
    <main className="min-h-screen bg-ground pb-28 lg:pb-8">
      <header className="bg-ink px-5 py-7 text-white">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-300">Warkop Pak Haji</p>
          <h1 className="mt-2 text-3xl font-extrabold">Pesan dari {menuQuery.data.table.label}</h1>
          <p className="mt-1 text-white/75">Pilih menu, lalu selesaikan pembayaran melalui Midtrans.</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:px-5">
        <section>
          <nav aria-label="Kategori menu" className="mb-5 flex gap-2 overflow-x-auto pb-2">
            {categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${category === item ? "bg-brand text-white" : "border border-line bg-white text-ink"}`}>{item}</button>)}
          </nav>
          <div className="grid gap-3 sm:grid-cols-2">
            {visibleMenus.map((menu) => {
              const qty = lines.find((line) => line.menu.id === menu.id)?.qty ?? 0;
              return <article key={menu.id} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
                <div className="min-w-0"><p className="text-xs font-bold text-brand">{menu.category.name}</p><h2 className="mt-1 font-extrabold">{menu.name}</h2><p className="mt-1 text-sm text-muted">{formatRupiah(menu.price)}</p></div>
                <div className="flex shrink-0 items-center gap-2">
                  <button onClick={() => setQty(menu, qty - 1)} aria-label={`Kurangi ${menu.name}`} className="h-11 w-11 rounded-xl border border-line font-bold">−</button>
                  <span className="w-5 text-center font-bold">{qty}</span>
                  <button onClick={() => setQty(menu, qty + 1)} disabled={qty >= 99} aria-label={`Tambah ${menu.name}`} className="h-11 w-11 rounded-xl bg-brand font-bold text-white disabled:opacity-40">+</button>
                </div>
              </article>;
            })}
          </div>
        </section>

        <aside className="h-fit rounded-3xl border border-line bg-white p-5 lg:sticky lg:top-5">
          <h2 className="text-xl font-extrabold">Pesanan · {menuQuery.data.table.label}</h2>
          {lines.length === 0 ? <p className="py-8 text-center text-sm text-muted">Pilih menu untuk mulai memesan.</p> : <div className="mt-4 space-y-4">
            {lines.map((line) => <div key={line.menu.id} className="border-b border-line pb-3">
              <div className="flex justify-between gap-3"><p className="font-bold">{line.qty} × {line.menu.name}</p><p className="shrink-0 text-sm font-bold">{formatRupiah(line.qty * line.menu.price)}</p></div>
              <input value={line.note} onChange={(event) => setLines((current) => current.map((item) => item.menu.id === line.menu.id ? { ...item, note: event.target.value } : item))} maxLength={255} placeholder="Catatan untuk dapur (opsional)" className="mt-2 h-10 w-full rounded-lg border border-line px-3 text-sm" />
            </div>)}
          </div>}
          <label className="mt-4 block text-sm font-bold text-muted">Nama pemesan (opsional)
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} placeholder="Nama Anda" className="mt-1.5 h-11 w-full rounded-xl border border-line px-3 text-ink" />
          </label>
          <div className="mt-5 flex justify-between border-t border-line pt-4 text-lg font-extrabold"><span>Total</span><span>{formatRupiah(total)}</span></div>
          {orderMutation.error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{errorMessage(orderMutation.error)}</p>}
          <button onClick={() => orderMutation.mutate()} disabled={!lines.length || orderMutation.isPending} className="mt-4 h-12 w-full rounded-xl bg-brand font-extrabold text-white disabled:opacity-50">
            {orderMutation.isPending ? "Membuat pembayaran…" : "Pesan & bayar dengan Midtrans"}
          </button>
          <p className="mt-2 text-center text-xs text-muted">Pesanan diteruskan ke dapur setelah pembayaran berhasil.</p>
        </aside>
      </div>
    </main>
  );
}
