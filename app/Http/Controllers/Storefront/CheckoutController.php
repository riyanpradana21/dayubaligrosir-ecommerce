<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\BankAccount;
use App\Models\ShippingMethod;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        private CartService $cartService,
        private CheckoutService $checkoutService
    ) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $cart = $this->cartService->getOrCreateCart($user, $request->session()->getId());
        $cartPayload = $this->cartService->getCartPayload($cart);

        if (empty($cartPayload['items'])) {
            return redirect()->route('cart.index')
                ->with('error', 'Keranjang belanja Anda masih kosong. Pilih produk terlebih dahulu.');
        }

        if (! empty($cartPayload['has_unavailable'])) {
            return redirect()->route('cart.index')
                ->with('error', 'Ada produk di keranjang yang stoknya tidak mencukupi atau sedang nonaktif. Silakan sesuaikan keranjang terlebih dahulu.');
        }

        $addresses = $user->addresses()->orderByDesc('is_default')->latest()->get();
        $shippingMethods = ShippingMethod::query()->active()->get();
        $bankAccounts = BankAccount::query()->active()->get();

        return Inertia::render('Storefront/Checkout', [
            'cart' => $cartPayload,
            'addresses' => $addresses,
            'shippingMethods' => $shippingMethods,
            'bankAccounts' => $bankAccounts,
            'idempotencyKey' => (string) Str::uuid(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'recipient_name' => ['required', 'string', 'max:120'],
            'recipient_whatsapp' => ['required', 'string', 'min:8', 'max:30'],
            'shipping_address' => ['required', 'string', 'max:500'],
            'shipping_city' => ['required', 'string', 'max:100'],
            'shipping_district' => ['required', 'string', 'max:100'],
            'shipping_postal_code' => ['required', 'string', 'max:20'],
            'shipping_method_id' => ['required', 'integer', 'exists:shipping_methods,id'],
            'bank_account_id' => ['required', 'integer', 'exists:bank_accounts,id'],
            'notes' => ['nullable', 'string', 'max:500'],
            'idempotency_key' => ['nullable', 'string', 'max:100'],
            'save_address' => ['nullable', 'boolean'],
        ]);

        $user = $request->user();
        $cart = $this->cartService->getOrCreateCart($user, $request->session()->getId());

        $order = $this->checkoutService->placeOrder($user, $cart, $validated);

        if ($request->boolean('save_address') && $user->addresses()->count() < 10) {
            $duplicateExists = $user->addresses()
                ->where('recipient_name', $validated['recipient_name'])
                ->where('address_line', $validated['shipping_address'])
                ->where('city', $validated['shipping_city'])
                ->where('district', $validated['shipping_district'])
                ->where('postal_code', $validated['shipping_postal_code'])
                ->exists();

            if (! $duplicateExists) {
                $user->addresses()->create([
                    'label' => 'Alamat Checkout',
                    'recipient_name' => $validated['recipient_name'],
                    'whatsapp' => $validated['recipient_whatsapp'],
                    'address_line' => $validated['shipping_address'],
                    'city' => $validated['shipping_city'],
                    'district' => $validated['shipping_district'],
                    'postal_code' => $validated['shipping_postal_code'],
                    'is_default' => $user->addresses()->count() === 0,
                ]);
            }
        }

        return redirect()->route('order.success', $order->order_number)
            ->with('success', 'Pesanan berhasil dibuat! Silakan lakukan transfer dan konfirmasi via WhatsApp.');
    }
}
