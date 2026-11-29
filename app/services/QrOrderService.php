<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\DiningTable;
use App\Models\Menu;
use App\Models\QrOrder;
use App\Models\User;
use App\Http\Resources\MenuResource;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class QrOrderService
{
    public function __construct(private TransactionService $transactions) {}

    public function menu(string $token): array
    {
        $table = DiningTable::where('qr_token', $token)->where('is_active', true)->firstOrFail();

        return [
            'table' => ['label' => $table->label],
            'menus' => MenuResource::collection(
                Menu::with('category')->where('is_active', true)->orderBy('name')->get()
            )->resolve(),
        ];
    }

    public function place(string $token, array $data): QrOrder
    {
        $table = DiningTable::where('qr_token', $token)->where('is_active', true)->firstOrFail();
        $serverKey = config('services.midtrans.server_key');
        if (! $serverKey) {
            throw new HttpException(503, 'Pembayaran Midtrans belum dikonfigurasi.');
        }

        $order = DB::transaction(function () use ($table, $data) {
            $existing = QrOrder::with(['items', 'table'])
                ->where('dining_table_id', $table->id)
                ->where('client_uuid', $data['client_uuid'])
                ->first();
            if ($existing) {
                return $existing;
            }

            $menus = Menu::whereIn('id', collect($data['items'])->pluck('menu_id'))
                ->where('is_active', true)->get()->keyBy('id');
            $items = [];
            $subtotal = 0;
            foreach ($data['items'] as $line) {
                $menu = $menus->get($line['menu_id']);
                if (! $menu) {
                    throw ValidationException::withMessages(['items' => 'Ada menu yang sudah tidak tersedia.']);
                }
                $lineTotal = $menu->price * $line['qty'];
                $subtotal += $lineTotal;
                $items[] = [
                    'menu_id' => $menu->id,
                    'menu_name_snapshot' => $menu->name,
                    'price_snapshot' => $menu->price,
                    'qty' => $line['qty'],
                    'note' => $line['note'] ?? null,
                    'line_total' => $lineTotal,
                ];
            }

            $code = Str::upper(Str::random(12));
            $order = QrOrder::create([
                'dining_table_id' => $table->id,
                'client_uuid' => $data['client_uuid'],
                'code' => $code,
                'midtrans_order_id' => 'QR-'.$code,
                'orderer_name' => $data['orderer_name'] ?? null,
                'subtotal' => $subtotal,
                'total' => $subtotal,
                'status' => 'menunggu_pembayaran',
                'expires_at' => now()->addMinutes(15),
            ]);
            $order->items()->createMany($items);

            return $order->load(['items', 'table']);
        });

        if ($order->snap_redirect_url) {
            return $order;
        }
        if ($order->status !== 'menunggu_pembayaran') {
            throw new HttpException(409, 'Pesanan ini sudah tidak dapat dibayar.');
        }

        try {
            $response = Http::acceptJson()
                ->withBasicAuth($serverKey, '')
                ->timeout(15)
                ->post($this->snapBaseUrl().'/snap/v1/transactions', [
                    'transaction_details' => [
                        'order_id' => $order->midtrans_order_id,
                        'gross_amount' => $order->total,
                    ],
                    'item_details' => $order->items->map(fn ($item) => [
                        'id' => (string) $item->menu_id,
                        'price' => $item->price_snapshot,
                        'quantity' => $item->qty,
                        'name' => mb_substr($item->menu_name_snapshot, 0, 50),
                    ])->all(),
                    'customer_details' => ['first_name' => $order->orderer_name ?: $order->table->label],
                    'callbacks' => [
                        'finish' => rtrim(config('app.frontend_url'), '/').'/pesanan/'.$order->code,
                    ],
                    'expiry' => [
                        'start_time' => now('Asia/Jakarta')->format('Y-m-d H:i:s O'),
                        'unit' => 'minute',
                        'duration' => 15,
                    ],
                ]);
        } catch (\Throwable $exception) {
            report($exception);
            $order->update(['status' => 'pembayaran_gagal']);
            throw new HttpException(502, 'Tidak dapat menghubungi Midtrans. Silakan kirim pesanan lagi.');
        }

        if (! $response->successful() || ! $response->json('redirect_url')) {
            \Illuminate\Support\Facades\Log::warning('Midtrans rejected Snap transaction creation.', [
                'order_id' => $order->midtrans_order_id,
                'http_status' => $response->status(),
                'status_code' => $response->json('status_code'),
                'status_message' => $response->json('status_message'),
                'error_messages' => $response->json('error_messages'),
            ]);
            $order->update(['status' => 'pembayaran_gagal']);
            throw new HttpException(502, 'Midtrans belum dapat membuat halaman pembayaran. Silakan coba lagi.');
        }

        $order->update([
            'snap_token' => $response->json('token'),
            'snap_redirect_url' => $response->json('redirect_url'),
        ]);

        return $order->fresh(['items', 'table']);
    }

    public function status(string $code): QrOrder
    {
        $order = QrOrder::with(['items', 'table'])->where('code', $code)->firstOrFail();
        if (! $order->transaction_id && $order->status === 'menunggu_pembayaran' && config('services.midtrans.server_key')) {
            try {
                $response = Http::acceptJson()
                    ->withBasicAuth(config('services.midtrans.server_key'), '')
                    ->timeout(8)
                    ->get($this->apiBaseUrl().'/v2/'.urlencode($order->midtrans_order_id).'/status');
            } catch (ConnectionException) {
                // The webhook remains the source of truth if status lookup is temporarily unavailable.
                return $order;
            }
            if ($response->successful()) {
                $data = $response->json();
                if (($data['order_id'] ?? null) === $order->midtrans_order_id
                    && number_format($order->total, 2, '.', '') === (string) ($data['gross_amount'] ?? '')) {
                    $this->applyPaymentStatus($order, $data);
                    $order->refresh()->load(['items', 'table']);
                }
            }
        }

        return $order;
    }

    public function handleNotification(array $data): void
    {
        $signatureKey = config('services.midtrans.signature_key');
        if (! $signatureKey || empty($data['signature_key'])) {
            throw new HttpException(403, 'Notifikasi Midtrans tidak valid.');
        }

        $expected = hash('sha512', ($data['order_id'] ?? '').($data['status_code'] ?? '').($data['gross_amount'] ?? '').$signatureKey);
        if (! hash_equals($expected, $data['signature_key'])) {
            throw new HttpException(403, 'Tanda tangan notifikasi Midtrans tidak cocok.');
        }

        $order = QrOrder::where('midtrans_order_id', $data['order_id'] ?? '')->firstOrFail();
        if (number_format($order->total, 2, '.', '') !== (string) ($data['gross_amount'] ?? '')) {
            throw new HttpException(422, 'Jumlah pembayaran tidak cocok.');
        }
        $this->applyPaymentStatus($order, $data);
    }

    public function queue()
    {
        QrOrder::where('status', 'menunggu_pembayaran')->where('expires_at', '<=', now())
            ->update(['status' => 'kedaluwarsa']);

        return QrOrder::with(['items', 'table'])
            ->whereIn('status', ['menunggu_pembayaran', 'dibayar', 'diproses', 'siap'])
            ->latest()->limit(100)->get();
    }

    public function advance(QrOrder $order, string $status): QrOrder
    {
        $next = ['dibayar' => 'diproses', 'diproses' => 'siap', 'siap' => 'selesai'];
        if (($next[$order->status] ?? null) !== $status) {
            throw ValidationException::withMessages(['status' => 'Status pesanan tidak dapat dilanjutkan.']);
        }

        $order->update(['status' => $status]);

        return $order->fresh(['items', 'table']);
    }

    public function tables()
    {
        return DiningTable::orderBy('label')->get();
    }

    public function createTable(array $data): DiningTable
    {
        return DiningTable::create($data + ['qr_token' => Str::random(48)]);
    }

    public function updateTable(DiningTable $table, array $data): DiningTable
    {
        $table->update($data);

        return $table->fresh();
    }

    public function regenerateTableToken(User $user, DiningTable $table): DiningTable
    {
        $table->update(['qr_token' => Str::random(48), 'token_regenerated_at' => now()]);
        AuditLog::create([
            'user_id' => $user->id,
            'action' => 'table.token_regenerated',
            'entity_type' => 'dining_table',
            'entity_id' => $table->id,
        ]);

        return $table->fresh();
    }

    private function applyPaymentStatus(QrOrder $order, array $data): void
    {
        if ($order->transaction_id) {
            return;
        }

        $status = $data['transaction_status'] ?? '';
        $fraud = $data['fraud_status'] ?? null;
        if (($status === 'settlement' || ($status === 'capture' && $fraud === 'accept'))
            && (string) ($data['status_code'] ?? '') === '200') {
            DB::transaction(function () use ($order, $data) {
                $order = QrOrder::with(['items', 'table'])->lockForUpdate()->findOrFail($order->id);
                if ($order->transaction_id) {
                    return;
                }
                $staff = User::where('is_active', true)->where('role', 'owner')->first()
                    ?? User::where('is_active', true)->where('role', 'cashier')->firstOrFail();
                $transaction = $this->transactions->createFromQrOrder($staff, $order);
                $order->update([
                    'transaction_id' => $transaction->id,
                    'status' => 'dibayar',
                    'midtrans_transaction_id' => $data['transaction_id'] ?? null,
                    'payment_type' => $data['payment_type'] ?? null,
                ]);
            });
        } elseif (in_array($status, ['deny', 'expire', 'cancel'], true)) {
            $order->update(['status' => 'pembayaran_gagal']);
        }
    }

    private function snapBaseUrl(): string
    {
        return config('services.midtrans.is_production')
            ? 'https://app.midtrans.com'
            : 'https://app.sandbox.midtrans.com';
    }

    private function apiBaseUrl(): string
    {
        return config('services.midtrans.is_production')
            ? 'https://api.midtrans.com'
            : 'https://api.sandbox.midtrans.com';
    }
}
