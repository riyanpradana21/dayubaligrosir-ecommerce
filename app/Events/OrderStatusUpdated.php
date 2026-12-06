<?php

namespace App\Events;

class OrderStatusUpdated extends BaseOrderBroadcastEvent
{
    public function broadcastAs(): string
    {
        return 'order.status_updated';
    }
}
