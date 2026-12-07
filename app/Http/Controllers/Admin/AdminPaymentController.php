<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\PaymentProof;
use App\Services\PaymentVerificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminPaymentController extends Controller
{
    public function __construct(private PaymentVerificationService $verification) {}

    public function index(Request $request): Response
    {
        $status = (string) $request->string('status', 'all');
        $search = trim((string) $request->string('search'));

        $payments = Payment::query()
            ->with(['order.user', 'proofs' => fn ($q) => $q->latest('id')])
            ->when($status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($search !== '', function ($q) use ($search) {
                $q->whereHas('order', fn ($oq) => $oq->where('order_number', 'like', "%{$search}%")
                    ->orWhere('recipient_name', 'like', "%{$search}%"));
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $payments->through(fn (Payment $p) => [
            'id' => $p->id,
            'order_id' => $p->order_id,
            'order_number' => $p->order?->order_number,
            'order_status' => $p->order?->order_status,
            'recipient_name' => $p->order?->recipient_name,
            'bank_name' => $p->bank_name,
            'account_name' => $p->account_name,
            'account_number' => $p->account_number,
            'amount' => (float) $p->amount,
            'status' => $p->status,
            'rejection_reason' => $p->rejection_reason,
            'verified_at' => $p->verified_at?->toIso8601String(),
            'created_at' => $p->created_at?->toIso8601String(),
            'proofs' => $p->proofs->map(fn ($pr) => [
                'id' => $pr->id,
                'sender_name' => $pr->sender_name,
                'transfer_amount' => $pr->transfer_amount !== null ? (float) $pr->transfer_amount : null,
                'transfer_date' => $pr->transfer_date?->toDateString(),
                'status' => $pr->status,
                'preview_url' => route('admin.payment-proof.show', $pr->id),
            ]),
        ]);

        return Inertia::render('Admin/Payments/Index', [
            'payments' => $payments,
            'filters' => [
                'status' => $status,
                'search' => $search,
            ],
        ]);
    }

    public function approve(Request $request, Payment $payment): RedirectResponse
    {
        $validated = $request->validate([
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $this->verification->approve($payment, $request->user(), $validated['notes'] ?? null);

        return back()->with('success', 'Pembayaran berhasil diverifikasi dan status pesanan diperbarui ke Diproses.');
    }

    public function reject(Request $request, Payment $payment): RedirectResponse
    {
        $validated = $request->validate([
            'rejection_reason' => ['required', 'string', 'min:5', 'max:500'],
        ]);

        $this->verification->reject($payment, $request->user(), $validated['rejection_reason']);

        return back()->with('info', 'Pembayaran ditolak. Pelanggan dapat mengunggah bukti transfer baru.');
    }

    public function proofFile(PaymentProof $proof): StreamedResponse
    {
        abort_unless(Storage::disk('local')->exists($proof->file_path), 404);

        return Storage::disk('local')->response($proof->file_path, $proof->original_filename, [
            'Content-Type' => $proof->mime_type,
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }
}
