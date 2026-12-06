<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ShippingMethod;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminShippingMethodController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/ShippingMethods/Index', [
            'shippingMethods' => ShippingMethod::query()->orderBy('sort_order')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['nullable', 'string', 'max:60', 'unique:shipping_methods,code'],
            'description' => ['nullable', 'string', 'max:500'],
            'base_cost' => ['required', 'numeric', 'min:0'],
            'estimated_days' => ['nullable', 'string', 'max:60'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        ShippingMethod::query()->create([
            ...$validated,
            'code' => ($validated['code'] ?? null) ?: Str::slug($validated['name'], '_') . '_' . Str::lower(Str::random(4)),
            'is_active' => $request->boolean('is_active', true),
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        return back()->with('success', 'Metode pengiriman berhasil ditambahkan.');
    }

    public function update(Request $request, ShippingMethod $shippingMethod): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['nullable', 'string', 'max:60', 'unique:shipping_methods,code,' . $shippingMethod->id],
            'description' => ['nullable', 'string', 'max:500'],
            'base_cost' => ['required', 'numeric', 'min:0'],
            'estimated_days' => ['nullable', 'string', 'max:60'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        $shippingMethod->update([
            ...$validated,
            'code' => ($validated['code'] ?? null) ?: $shippingMethod->code,
            'is_active' => $request->boolean('is_active', true),
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        return back()->with('success', 'Metode pengiriman berhasil diperbarui.');
    }

    public function destroy(ShippingMethod $shippingMethod): RedirectResponse
    {
        $shippingMethod->delete();

        return back()->with('info', 'Metode pengiriman dihapus.');
    }
}
