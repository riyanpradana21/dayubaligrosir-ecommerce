<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;

class OrderPolicy
{
    public function view(User $user, Order $order): bool
    {
        return $user->isAdmin() || $order->user_id === $user->id;
    }

    public function uploadProof(User $user, Order $order): bool
    {
        return $order->user_id === $user->id && $order->canUploadPaymentProof();
    }

    public function manage(User $user): bool
    {
        return $user->isAdmin();
    }
}
