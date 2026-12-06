<?php

namespace App\Events;

class OrderCreated extends BaseOrderBroadcastEvent
{
    public function broadcastAs(): string
    {
        return 'order.created';
    }
}
