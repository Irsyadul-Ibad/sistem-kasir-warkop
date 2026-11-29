<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QrOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'table_label' => $this->table?->label,
            'orderer_name' => $this->orderer_name,
            'status' => $this->status,
            'subtotal' => $this->subtotal,
            'total' => $this->total,
            'expires_at' => $this->expires_at,
            'payment_url' => $this->when($request->is('api/public/*'), $this->snap_redirect_url),
            'transaction_id' => $this->transaction_id,
            'payment_type' => $this->payment_type,
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'menu_name' => $item->menu_name_snapshot,
                'price' => $item->price_snapshot,
                'qty' => $item->qty,
                'note' => $item->note,
                'line_total' => $item->line_total,
            ])),
            'created_at' => $this->created_at,
        ];
    }
}
