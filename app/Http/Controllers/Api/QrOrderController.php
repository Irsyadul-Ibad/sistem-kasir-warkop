<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicQrOrderRequest;
use App\Http\Requests\UpdateQrOrderStatusRequest;
use App\Http\Resources\QrOrderResource;
use App\Models\QrOrder;
use App\Services\QrOrderService;
use Illuminate\Http\Request;

class QrOrderController extends Controller
{
    public function menu(string $token, QrOrderService $service)
    {
        return response()->json($service->menu($token));
    }

    public function store(PublicQrOrderRequest $request, string $token, QrOrderService $service)
    {
        $order = $service->place($token, $request->validated());

        return (new QrOrderResource($order))->response()->setStatusCode(201);
    }

    public function show(string $code, QrOrderService $service)
    {
        return new QrOrderResource($service->status($code));
    }

    public function notification(Request $request, QrOrderService $service)
    {
        $service->handleNotification($request->all());

        return response()->json(['message' => 'Notifikasi diterima.']);
    }

    public function queue(QrOrderService $service)
    {
        return QrOrderResource::collection($service->queue());
    }

    public function advance(UpdateQrOrderStatusRequest $request, QrOrder $order, QrOrderService $service)
    {
        return new QrOrderResource($service->advance($order, $request->validated('status')));
    }
}
