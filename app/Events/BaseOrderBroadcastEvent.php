<?php

namespace App\Events;

use App\Models\Order;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

abstract class BaseOrderBroadcastEvent implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Order $order)
    {
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('admin.orders'),
            new PrivateChannel('orders.' . $this->order->id),
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'order_status' => $this->order->order_status,
            'payment_status' => $this->order->payment_status,
            'total_amount' => (float) $this->order->total_amount,
            'recipient_name' => $this->order->recipient_name,
            'updated_at' => optional($this->order->updated_at)->toIso8601String(),
        ];
    }

    public static function dispatchSafely(Order $order): void
    {
        try {
            event(new static($order));
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
