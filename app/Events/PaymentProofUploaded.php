<?php

namespace App\Events;

class PaymentProofUploaded extends BaseOrderBroadcastEvent
{
    public function broadcastAs(): string
    {
        return 'payment.proof_uploaded';
    }
}
