<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dining_tables', function (Blueprint $table) {
            $table->id();
            $table->string('label')->unique();
            $table->string('qr_token', 64)->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamp('token_regenerated_at')->nullable();
            $table->timestamps();
        });

        Schema::create('qr_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dining_table_id')->constrained('dining_tables');
            $table->foreignId('transaction_id')->nullable()->constrained()->nullOnDelete();
            $table->uuid('client_uuid');
            $table->string('code', 16)->unique();
            $table->string('midtrans_order_id', 50)->unique();
            $table->string('snap_token', 64)->nullable();
            $table->text('snap_redirect_url')->nullable();
            $table->string('midtrans_transaction_id')->nullable();
            $table->string('payment_type')->nullable();
            $table->string('orderer_name', 120)->nullable();
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('total');
            $table->string('status')->default('menunggu_pembayaran');
            $table->timestamp('expires_at')->index();
            $table->timestamps();
            $table->unique(['dining_table_id', 'client_uuid']);
            $table->index(['status', 'created_at']);
        });

        Schema::create('qr_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('qr_order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('menu_id')->constrained('menus');
            $table->string('menu_name_snapshot');
            $table->unsignedInteger('price_snapshot');
            $table->unsignedInteger('qty');
            $table->string('note')->nullable();
            $table->unsignedInteger('line_total');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('qr_order_items');
        Schema::dropIfExists('qr_orders');
        Schema::dropIfExists('dining_tables');
    }
};
