<?php

namespace App\Events;

class PaymentVerified extends BaseOrderBroadcastEvent
{
    public function broadcastAs(): string
    {
        return 'payment.verified';
    }
}
