<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Models\Order;
use App\Models\PaymentProof;
use App\Services\AddressRegionService;
use App\Services\MediaService;
use App\Services\PaymentVerificationService;
use App\Services\WhatsAppService;
use App\Support\CatalogSerializer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CustomerAccountController extends Controller
{
    public function __construct(
        private CatalogSerializer $serializer,
        private PaymentVerificationService $paymentVerification,
        private WhatsAppService $whatsApp,
        private MediaService $media,
        private AddressRegionService $addressRegions
    ) {}

    public function dashboard(Request $request): Response
    {
        $user = $request->user();

        $recentOrders = $user->orders()
            ->with('items')
            ->latest()
            ->take(5)
            ->get()
            ->map(fn (Order $order) => [
                ...$this->serializer->orderSummary($order),
                'items_count' => $order->items->sum('quantity'),
            ]);

        return Inertia::render('Account/Dashboard', [
            'stats' => [
                'total_orders' => $user->orders()->count(),
                'pending_payments' => $user->orders()->whereIn('payment_status', [Order::PAYMENT_PENDING, Order::PAYMENT_REJECTED])->count(),
                'active_orders' => $user->orders()->whereIn('order_status', [Order::STATUS_PENDING, Order::STATUS_PROCESSING, Order::STATUS_SHIPPED])->count(),
                'addresses_count' => $user->addresses()->count(),
            ],
            'recentOrders' => $recentOrders,
        ]);
    }

    public function profile(): Response
    {
        return Inertia::render('Account/Profile');
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email,'.$user->id],
            'phone' => ['required', 'string', 'min:8', 'max:30'],
        ]);

        $user->update($validated);

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back()->with('success', 'Kata sandi berhasil diperbarui.');
    }

    public function addresses(Request $request): Response
    {
        return Inertia::render('Account/Addresses', [
            'addresses' => $request->user()->addresses()->orderByDesc('is_default')->latest()->get(),
        ]);
    }

    public function storeAddress(Request $request): RedirectResponse
    {
        $validated = $this->validatedAddressData($request);

        $user = $request->user();

        DB::transaction(function () use ($request, $user, $validated) {
            $isDefault = $request->boolean('is_default') || $user->addresses()->count() === 0;

            if ($isDefault) {
                $user->addresses()->update(['is_default' => false]);
            }

            $user->addresses()->create([
                ...$validated,
                'is_default' => $isDefault,
            ]);
        });

        return back()->with('success', 'Alamat baru berhasil disimpan.');
    }

    public function updateAddress(Request $request, Address $address): RedirectResponse
    {
        $this->authorize('update', $address);

        $validated = $this->validatedAddressData($request);

        DB::transaction(function () use ($request, $address, $validated) {
            $isDefault = $request->boolean('is_default');
            if ($isDefault) {
                $request->user()->addresses()->whereKeyNot($address->id)->update(['is_default' => false]);
            }

            $address->update([
                ...$validated,
                'is_default' => $isDefault || $address->is_default,
            ]);
        });

        return back()->with('success', 'Alamat berhasil diperbarui.');
    }

    /**
     * @return array{
     *     label: string,
     *     recipient_name: string,
     *     whatsapp: string,
     *     address_line: string,
     *     province_code: string,
     *     city_code: string,
     *     district_code: string,
     *     village_code: string,
     *     postal_code: string,
     *     notes?: string|null,
     *     is_default?: bool|null,
     *     province: string,
     *     city: string,
     *     district: string,
     *     village: string
     * }
     */
    private function validatedAddressData(Request $request): array
    {
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:60'],
            'recipient_name' => ['required', 'string', 'max:120'],
            'whatsapp' => ['required', 'string', 'min:8', 'max:30'],
            'address_line' => ['required', 'string', 'max:500'],
            'province_code' => ['required', 'string', 'size:2', 'regex:/^\d{2}$/'],
            'city_code' => ['required', 'string', 'size:4', 'regex:/^\d{4}$/'],
            'district_code' => ['required', 'string', 'size:7', 'regex:/^\d{7}$/'],
            'village_code' => ['required', 'string', 'size:10', 'regex:/^\d{10}$/'],
            'postal_code' => ['required', 'string', 'max:20'],
            'notes' => ['nullable', 'string', 'max:300'],
            'is_default' => ['nullable', 'boolean'],
        ]);

        return [
            ...$validated,
            ...$this->addressRegions->resolve(
                $validated['province_code'],
                $validated['city_code'],
                $validated['district_code'],
                $validated['village_code'],
            ),
        ];
    }

    public function deleteAddress(Address $address): RedirectResponse
    {
        $this->authorize('delete', $address);

        DB::transaction(function () use ($address) {
            $wasDefault = $address->is_default;
            $userId = $address->user_id;
            $address->delete();

            if ($wasDefault) {
                $nextDefault = Address::query()->where('user_id', $userId)->latest('id')->first();
                if ($nextDefault) {
                    $nextDefault->update(['is_default' => true]);
                }
            }
        });

        return back()->with('info', 'Alamat telah dihapus.');
    }

    public function orders(Request $request): Response
    {
        $status = (string) $request->string('status', 'all');

        $orders = $request->user()->orders()
            ->with(['items', 'payment'])
            ->when($status !== 'all', fn ($q) => $q->where('order_status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $orders->through(fn (Order $order) => [
            ...$this->serializer->orderSummary($order),
            'items_count' => $order->items->sum('quantity'),
            'first_item_name' => $order->items->first()?->product_name,
            'bank_name' => $order->payment?->bank_name,
        ]);

        return Inertia::render('Account/Orders', [
            'orders' => $orders,
            'statusFilter' => $status,
        ]);
    }

    public function orderDetail(string $orderNumber): Response
    {
        $order = Order::query()
            ->with(['items', 'payment.proofs' => fn ($q) => $q->latest('id'), 'statusHistories'])
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $this->authorize('view', $order);

        return Inertia::render('Account/OrderDetail', [
            'order' => [
                ...$this->serializer->orderSummary($order),
                'items' => $order->items->map(fn ($item) => [
                    'id' => $item->id,
                    'product_name' => $item->product_name,
                    'sku' => $item->sku,
                    'image' => $this->media->resolveUrl($item->product_image),
                    'unit_price' => (float) $item->unit_price,
                    'quantity' => $item->quantity,
                    'subtotal' => (float) $item->subtotal,
                ]),
                'payment' => $order->payment ? [
                    'id' => $order->payment->id,
                    'bank_name' => $order->payment->bank_name,
                    'account_name' => $order->payment->account_name,
                    'account_number' => $order->payment->account_number,
                    'amount' => (float) $order->payment->amount,
                    'status' => $order->payment->status,
                    'rejection_reason' => $order->payment->rejection_reason,
                    'verified_at' => $order->payment->verified_at?->toIso8601String(),
                    'proofs' => $order->payment->proofs->map(fn ($p) => [
                        'id' => $p->id,
                        'original_filename' => $p->original_filename,
                        'status' => $p->status,
                        'sender_name' => $p->sender_name,
                        'transfer_amount' => $p->transfer_amount !== null ? (float) $p->transfer_amount : null,
                        'transfer_date' => $p->transfer_date?->toDateString(),
                        'review_notes' => $p->review_notes,
                        'created_at' => $p->created_at?->toIso8601String(),
                        'preview_url' => route('account.payment-proof.show', $p->id),
                    ]),
                ] : null,
                'status_histories' => $order->statusHistories->map(fn ($h) => [
                    'id' => $h->id,
                    'field' => $h->field,
                    'from_status' => $h->from_status,
                    'to_status' => $h->to_status,
                    'notes' => $h->notes,
                    'created_at' => $h->created_at?->toIso8601String(),
                ]),
                'can_upload_proof' => $order->canUploadPaymentProof(),
            ],
            'whatsappUrl' => $this->whatsApp->buildOrderUrl($order),
        ]);
    }

    public function uploadPaymentProof(Request $request, string $orderNumber): RedirectResponse
    {
        $order = Order::query()->where('order_number', $orderNumber)->firstOrFail();
        $this->authorize('uploadProof', $order);

        $validated = $request->validate([
            'proof' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp', 'max:5120'],
            'sender_name' => ['required', 'string', 'max:120'],
            'transfer_amount' => ['required', 'numeric', 'min:1'],
            'transfer_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:300'],
        ]);

        $this->paymentVerification->uploadProof(
            $order,
            $request->user(),
            $request->file('proof'),
            $validated
        );

        return back()->with('success', 'Bukti transfer berhasil diunggah dan menunggu verifikasi admin.');
    }

    public function paymentProofFile(Request $request, PaymentProof $proof): StreamedResponse
    {
        $proof->loadMissing('payment.order');
        $order = $proof->payment->order;

        $this->authorize('view', $order);

        abort_unless(Storage::disk('local')->exists($proof->file_path), 404);

        return Storage::disk('local')->response($proof->file_path, $proof->original_filename, [
            'Content-Type' => $proof->mime_type,
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }
}
