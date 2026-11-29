<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QrOrder extends Model
{
    protected $fillable = [
        'dining_table_id', 'transaction_id', 'client_uuid', 'code', 'midtrans_order_id',
        'snap_token', 'snap_redirect_url', 'midtrans_transaction_id', 'payment_type',
        'orderer_name', 'subtotal', 'total', 'status', 'expires_at',
    ];

    protected $casts = ['expires_at' => 'datetime'];

    public function table()
    {
        return $this->belongsTo(DiningTable::class, 'dining_table_id');
    }

    public function transaction()
    {
        return $this->belongsTo(Transaction::class);
    }

    public function items()
    {
        return $this->hasMany(QrOrderItem::class);
    }
}
