<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(private CartService $cartService)
    {
    }

    public function index(Request $request): Response
    {
        $cart = $this->cartService->getOrCreateCart($request->user(), $request->session()->getId());

        return Inertia::render('Storefront/Cart', [
            'cart' => $this->cartService->getCartPayload($cart),
        ]);
    }

    public function add(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:999'],
            'buy_now' => ['nullable', 'boolean'],
        ]);

        $cart = $this->cartService->getOrCreateCart($request->user(), $request->session()->getId());
        $this->cartService->addItem($cart, (int) $validated['product_id'], (int) $validated['quantity']);

        if ($request->boolean('buy_now')) {
            return redirect()->route('checkout.index')
                ->with('success', 'Produk ditambahkan. Silakan selesaikan checkout Anda.');
        }

        return back()->with('success', 'Produk berhasil ditambahkan ke keranjang.');
    }

    public function update(Request $request, int $itemId): RedirectResponse
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:999'],
        ]);

        $cart = $this->cartService->getOrCreateCart($request->user(), $request->session()->getId());
        $this->cartService->updateItemQuantity($cart, $itemId, (int) $validated['quantity']);

        return back()->with('success', 'Jumlah item diperbarui.');
    }

    public function remove(Request $request, int $itemId): RedirectResponse
    {
        $cart = $this->cartService->getOrCreateCart($request->user(), $request->session()->getId());
        $this->cartService->removeItem($cart, $itemId);

        return back()->with('info', 'Produk dihapus dari keranjang.');
    }
}
