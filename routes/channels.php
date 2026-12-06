<?php

use App\Models\Order;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('admin.orders', function ($user) {
    return $user && $user->isAdmin();
});

Broadcast::channel('orders.{orderId}', function ($user, int $orderId) {
    if (! $user) {
        return false;
    }

    if ($user->isAdmin()) {
        return true;
    }

    return Order::query()->whereKey($orderId)->where('user_id', $user->id)->exists();
});
