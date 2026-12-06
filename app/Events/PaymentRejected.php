<?php

namespace App\Events;

class PaymentRejected extends BaseOrderBroadcastEvent
{
    public function broadcastAs(): string
    {
        return 'payment.rejected';
    }
}
