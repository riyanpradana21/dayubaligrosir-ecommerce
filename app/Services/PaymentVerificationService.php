<?php

namespace App\Services;

use App\Events\PaymentProofUploaded;
use App\Events\PaymentRejected;
use App\Events\PaymentVerified;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\PaymentProof;
use App\Models\User;
use App\Notifications\AdminOrderNotification;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

class PaymentVerificationService
{
    public function __construct(private MediaService $media) {}

    public function uploadProof(Order $order, User $user, UploadedFile $file, array $meta): PaymentProof
    {
        if (! $order->canUploadPaymentProof()) {
            throw ValidationException::withMessages([
                'proof' => 'Pesanan ini tidak dapat menerima unggahan bukti pembayaran.',
            ]);
        }

        $storedPath = $this->media->storePrivatePaymentProof($file);

        return DB::transaction(function () use ($order, $user, $file, $meta, $storedPath) {
            /** @var Order $lockedOrder */
            $lockedOrder = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            /** @var Payment $payment */
            $payment = $lockedOrder->payment()->lockForUpdate()->firstOrFail();

            $proof = PaymentProof::query()->create([
                'payment_id' => $payment->id,
                'user_id' => $user->id,
                'file_path' => $storedPath,
                'original_filename' => $file->getClientOriginalName(),
                'mime_type' => $file->getMimeType() ?: $file->getClientMimeType(),
                'file_size' => $file->getSize(),
                'sender_name' => $meta['sender_name'] ?? null,
                'transfer_amount' => $meta['transfer_amount'] ?? $payment->amount,
                'transfer_date' => $meta['transfer_date'] ?? now()->toDateString(),
                'notes' => $meta['notes'] ?? null,
                'status' => 'pending',
            ]);

            $prevPaymentStatus = $lockedOrder->payment_status;

            $payment->update([
                'status' => Order::PAYMENT_SUBMITTED,
                'rejection_reason' => null,
            ]);

            $lockedOrder->update([
                'payment_status' => Order::PAYMENT_SUBMITTED,
            ]);

            OrderStatusHistory::query()->create([
                'order_id' => $lockedOrder->id,
                'changed_by' => $user->id,
                'field' => 'payment_status',
                'from_status' => $prevPaymentStatus,
                'to_status' => Order::PAYMENT_SUBMITTED,
                'notes' => 'Pelanggan mengunggah bukti transfer.',
            ]);

            DB::afterCommit(function () use ($lockedOrder) {
                $freshOrder = $lockedOrder->fresh(['items', 'payment']);
                $admins = User::query()->where('role', User::ROLE_ADMIN)->where('is_active', true)->get();

                if ($admins->isNotEmpty()) {
                    Notification::send(
                        $admins,
                        new AdminOrderNotification(
                            $freshOrder,
                            'payment_proof_uploaded',
                            "Bukti transfer diunggah untuk pesanan {$freshOrder->order_number}"
                        )
                    );
                }

                PaymentProofUploaded::dispatchSafely($freshOrder);
            });

            return $proof;
        });
    }

    public function approve(Payment $payment, User $admin, ?string $notes = null): Order
    {
        return DB::transaction(function () use ($payment, $admin, $notes) {
            /** @var Payment $lockedPayment */
            $lockedPayment = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();
            /** @var Order $lockedOrder */
            $lockedOrder = Order::query()->whereKey($lockedPayment->order_id)->lockForUpdate()->firstOrFail();

            if ($lockedOrder->order_status === Order::STATUS_CANCELLED) {
                throw ValidationException::withMessages([
                    'payment' => 'Tidak dapat menyetujui pembayaran untuk pesanan yang sudah dibatalkan.',
                ]);
            }

            if ($lockedPayment->status === Order::PAYMENT_PAID) {
                return $lockedOrder;
            }

            $prevPaymentStatus = $lockedOrder->payment_status;
            $prevOrderStatus = $lockedOrder->order_status;

            $lockedPayment->update([
                'status' => Order::PAYMENT_PAID,
                'verified_by' => $admin->id,
                'verified_at' => now(),
                'rejection_reason' => null,
            ]);

            $lockedPayment->proofs()
                ->where('status', 'pending')
                ->update([
                    'status' => 'approved',
                    'reviewed_by' => $admin->id,
                    'reviewed_at' => now(),
                    'review_notes' => $notes ?: 'Pembayaran terverifikasi oleh admin.',
                ]);

            $nextOrderStatus = $prevOrderStatus === Order::STATUS_PENDING
                ? Order::STATUS_PROCESSING
                : $prevOrderStatus;

            $lockedOrder->update([
                'payment_status' => Order::PAYMENT_PAID,
                'order_status' => $nextOrderStatus,
                'paid_at' => now(),
            ]);

            OrderStatusHistory::query()->create([
                'order_id' => $lockedOrder->id,
                'changed_by' => $admin->id,
                'field' => 'payment_status',
                'from_status' => $prevPaymentStatus,
                'to_status' => Order::PAYMENT_PAID,
                'notes' => $notes ?: 'Pembayaran diverifikasi dan disetujui oleh admin.',
            ]);

            if ($nextOrderStatus !== $prevOrderStatus) {
                OrderStatusHistory::query()->create([
                    'order_id' => $lockedOrder->id,
                    'changed_by' => $admin->id,
                    'field' => 'order_status',
                    'from_status' => $prevOrderStatus,
                    'to_status' => $nextOrderStatus,
                    'notes' => 'Status pesanan otomatis diproses setelah pembayaran diverifikasi.',
                ]);
            }

            DB::afterCommit(function () use ($lockedOrder) {
                PaymentVerified::dispatchSafely($lockedOrder->fresh(['items', 'payment']));
            });

            return $lockedOrder->fresh(['items', 'payment']);
        });
    }

    public function reject(Payment $payment, User $admin, string $reason): Order
    {
        return DB::transaction(function () use ($payment, $admin, $reason) {
            /** @var Payment $lockedPayment */
            $lockedPayment = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();
            /** @var Order $lockedOrder */
            $lockedOrder = Order::query()->whereKey($lockedPayment->order_id)->lockForUpdate()->firstOrFail();

            if ($lockedOrder->order_status === Order::STATUS_CANCELLED) {
                throw ValidationException::withMessages([
                    'payment' => 'Tidak dapat menolak pembayaran untuk pesanan yang sudah dibatalkan.',
                ]);
            }

            if ($lockedPayment->status === Order::PAYMENT_PAID) {
                throw ValidationException::withMessages([
                    'payment' => 'Pembayaran yang sudah lunas tidak dapat ditolak.',
                ]);
            }

            $prevPaymentStatus = $lockedOrder->payment_status;

            $lockedPayment->update([
                'status' => Order::PAYMENT_REJECTED,
                'verified_by' => $admin->id,
                'verified_at' => now(),
                'rejection_reason' => $reason,
            ]);

            $lockedPayment->proofs()
                ->where('status', 'pending')
                ->update([
                    'status' => 'rejected',
                    'reviewed_by' => $admin->id,
                    'reviewed_at' => now(),
                    'review_notes' => $reason,
                ]);

            $lockedOrder->update([
                'payment_status' => Order::PAYMENT_REJECTED,
            ]);

            OrderStatusHistory::query()->create([
                'order_id' => $lockedOrder->id,
                'changed_by' => $admin->id,
                'field' => 'payment_status',
                'from_status' => $prevPaymentStatus,
                'to_status' => Order::PAYMENT_REJECTED,
                'notes' => "Pembayaran ditolak: {$reason}",
            ]);

            DB::afterCommit(function () use ($lockedOrder) {
                PaymentRejected::dispatchSafely($lockedOrder->fresh(['items', 'payment']));
            });

            return $lockedOrder->fresh(['items', 'payment']);
        });
    }
}
