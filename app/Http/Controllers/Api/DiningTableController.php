<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DiningTableRequest;
use App\Http\Resources\DiningTableResource;
use App\Models\DiningTable;
use App\Services\QrOrderService;
use Illuminate\Http\Request;

class DiningTableController extends Controller
{
    public function index(QrOrderService $service)
    {
        return DiningTableResource::collection($service->tables());
    }

    public function store(DiningTableRequest $request, QrOrderService $service)
    {
        return (new DiningTableResource($service->createTable($request->validated())))
            ->response()->setStatusCode(201);
    }

    public function update(DiningTableRequest $request, DiningTable $table, QrOrderService $service)
    {
        return new DiningTableResource($service->updateTable($table, $request->validated()));
    }

    public function regenerate(Request $request, DiningTable $table, QrOrderService $service)
    {
        return new DiningTableResource($service->regenerateTableToken($request->user(), $table));
    }
}
