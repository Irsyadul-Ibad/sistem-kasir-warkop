import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";
import { api } from "../../lib/api";

type DiningTable = { id: number; label: string; token: string; is_active: boolean };
type Collection = { data: DiningTable[] };

export default function TablesPage() {
  const client = useQueryClient();
  const [label, setLabel] = useState("");
  const [message, setMessage] = useState("");
  const query = useQuery({
    queryKey: ["dining-tables"],
    queryFn: async () => (await api.get<Collection>("/tables")).data.data,
  });
  const create = useMutation({
    mutationFn: async () => api.post("/tables", { label: label.trim(), is_active: true }),
    onSuccess: () => { setLabel(""); void client.invalidateQueries({ queryKey: ["dining-tables"] }); },
  });
  const toggle = useMutation({
    mutationFn: async ({ table, active }: { table: DiningTable; active: boolean }) => api.put(`/tables/${table.id}`, { label: table.label, is_active: active }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["dining-tables"] }),
  });
  const regenerate = useMutation({
    mutationFn: async (table: DiningTable) => api.post(`/tables/${table.id}/regenerate-token`),
    onSuccess: () => { setMessage("QR diperbarui. QR lama sudah tidak berlaku."); void client.invalidateQueries({ queryKey: ["dining-tables"] }); },
  });
  const tables = query.data ?? [];

  function customerUrl(table: DiningTable) {
    return `${window.location.origin}/app/m/${table.token}`;
  }

  async function copyUrl(table: DiningTable) {
    try {
      await navigator.clipboard.writeText(customerUrl(table));
      setMessage(`Link ${table.label} disalin.`);
    } catch {
      setMessage("Browser tidak mengizinkan menyalin link. Salin alamat yang tampil di bawah QR.");
    }
  }

  return <main className="mx-auto min-h-screen max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
    <header><p className="font-semibold text-muted">Panel owner</p><h1 className="mt-1 text-3xl font-extrabold">Meja & QR pesanan</h1><p className="mt-2 text-muted">Setiap QR membuka menu khusus meja tersebut. Pembeli memesan dan membayar lewat Midtrans.</p></header>

    <form onSubmit={(event) => { event.preventDefault(); setMessage(""); create.mutate(); }} className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row">
      <label className="flex-1 text-sm font-bold">Nama / nomor meja
        <input value={label} onChange={(event) => setLabel(event.target.value)} maxLength={80} required placeholder="Contoh: Meja 1" className="mt-1.5 h-12 w-full rounded-xl border border-line px-3 font-semibold" />
      </label>
      <button disabled={create.isPending || !label.trim()} className="h-12 self-end rounded-xl bg-brand px-5 font-extrabold text-white disabled:opacity-50">{create.isPending ? "Membuat…" : "Tambah meja"}</button>
    </form>
    {create.error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{axios.isAxiosError(create.error) ? create.error.response?.data?.message ?? "Meja belum bisa dibuat." : "Meja belum bisa dibuat."}</p>}
    {message && <p role="status" className="mt-3 text-sm font-semibold text-emerald-800">{message}</p>}
    {tables.length > 0 && <button onClick={() => window.print()} className="mt-5 h-11 rounded-xl border border-line bg-white px-4 font-bold print:hidden">Cetak semua QR meja</button>}
    {query.isLoading ? <p className="mt-8 text-muted">Memuat meja…</p> : query.isError ? <div role="alert" className="mt-6 rounded-2xl bg-red-50 p-5 text-red-800">Daftar meja belum bisa dimuat. Periksa koneksi lalu coba lagi.</div> : tables.length === 0 ? <p className="mt-8 rounded-2xl border border-line bg-white p-8 text-center text-muted">Belum ada meja. Tambahkan meja untuk membuat QR.</p> : (
      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        {tables.map((table) => <article key={table.id} className={`rounded-3xl border bg-white p-5 ${table.is_active ? "border-line" : "border-amber-300 opacity-70"}`}>
          <div className="flex items-start justify-between gap-3"><div><h2 className="text-xl font-extrabold">{table.label}</h2><p className={`mt-1 text-sm font-bold ${table.is_active ? "text-emerald-700" : "text-amber-800"}`}>{table.is_active ? "Aktif" : "Dinonaktifkan"}</p></div>
            <button onClick={() => toggle.mutate({ table, active: !table.is_active })} disabled={toggle.isPending} className="min-h-10 rounded-xl border border-line px-3 text-sm font-bold">{table.is_active ? "Nonaktifkan" : "Aktifkan"}</button></div>
          <div className="mt-5 grid justify-items-center rounded-2xl bg-white p-4">
            {table.is_active ? <QRCodeSVG value={customerUrl(table)} size={176} level="M" includeMargin /> : <div className="grid h-48 w-48 place-items-center rounded-xl bg-slate-100 text-center text-sm font-bold text-muted">Aktifkan meja untuk memakai QR</div>}
          </div>
          <p className="break-all text-center text-xs text-muted">{customerUrl(table)}</p>
          <button onClick={() => void copyUrl(table)} className="mt-4 h-11 w-full rounded-xl border border-line text-sm font-bold">Salin link</button>
          <button onClick={() => { if (window.confirm(`Ganti QR ${table.label}? QR yang lama langsung tidak berlaku.`)) regenerate.mutate(table); }} disabled={regenerate.isPending} className="mt-2 h-10 w-full text-sm font-bold text-red-700">Buat QR baru</button>
        </article>)}
      </section>
    )}
  </main>;
}
