<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DiningTable extends Model
{
    protected $fillable = ['label', 'qr_token', 'is_active', 'token_regenerated_at'];

    protected $casts = ['is_active' => 'boolean', 'token_regenerated_at' => 'datetime'];

    public function orders()
    {
        return $this->hasMany(QrOrder::class);
    }
}
