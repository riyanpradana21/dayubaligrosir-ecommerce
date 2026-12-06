<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class AdminOrderNotification extends Notification
{
    use Queueable;

    public function __construct(
        public Order $order,
        public string $eventType,
        public string $message
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'event_type' => $this->eventType,
            'message' => $this->message,
            'total_amount' => (float) $this->order->total_amount,
            'order_status' => $this->order->order_status,
            'payment_status' => $this->order->payment_status,
        ];
    }
}
