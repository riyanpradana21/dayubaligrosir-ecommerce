import { Link, router } from '@inertiajs/react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { SafeImage } from '@/Components/UI/SafeImage';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import { formatIDR } from '@/lib/format';
import type { CartPayload } from '@/types';

export default function Cart({ cart }: { cart: CartPayload }) {
    const updateQty = (itemId: number, quantity: number) => {
        if (quantity < 1) return;
        router.patch(`/cart/${itemId}`, { quantity }, { preserveScroll: true });
    };

    const removeItem = (itemId: number) => {
        router.delete(`/cart/${itemId}`, { preserveScroll: true });
    };

    return (
        <StorefrontLayout>
            <SeoHead title="Keranjang Belanja" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                <h1 className="text-2xl font-semibold text-[#174D38] sm:text-3xl">Keranjang Belanja</h1>

                {cart.items.length === 0 ? (
                    <div className="mt-8 rounded-3xl border border-dashed border-[#174D38]/20 bg-white p-12 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF9EF] text-[#174D38]">
                            <ShoppingBag className="h-7 w-7" />
                        </div>
                        <h2 className="mt-4 text-lg font-semibold text-[#242424]">Keranjang Anda masih kosong</h2>
                        <p className="mt-1 text-sm text-neutral-600">
                            Jelajahi pilihan oleh-oleh khas Bali favorit Anda sekarang.
                        </p>
                        <Link
                            href="/shop"
                            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#174D38] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#36865B]"
                        >
                            Mulai Belanja
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                ) : (
                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Items List */}
                        <div className="space-y-4 lg:col-span-8">
                            {cart.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex flex-col gap-4 rounded-2xl border border-[#174D38]/10 bg-white p-4 shadow-2xs sm:flex-row sm:items-center"
                                >
                                    <Link
                                        href={`/product/${item.slug}`}
                                        className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#FFF9EF]"
                                    >
                                        <SafeImage
                                            src={item.image}
                                            alt={item.name}
                                            className="h-full w-full object-cover"
                                        />
                                    </Link>

                                    <div className="min-w-0 flex-1">
                                        {item.category_name && (
                                            <p className="text-[11px] font-medium text-[#36865B]">
                                                {item.category_name}
                                            </p>
                                        )}
                                        <Link
                                            href={`/product/${item.slug}`}
                                            className="mt-0.5 block text-sm font-semibold text-[#242424] hover:text-[#174D38] sm:text-base"
                                        >
                                            {item.name}
                                        </Link>
                                        <p className="mt-1 text-sm font-semibold tabular-nums text-[#174D38]">
                                            {formatIDR(item.unit_price)}
                                            <span className="ml-2 text-xs font-normal text-neutral-500">
                                                / unit (Stok: {item.stock})
                                            </span>
                                        </p>
                                        {!item.is_available && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                Stok tidak mencukupi atau produk sedang nonaktif. Silakan kurangi jumlah atau hapus produk ini.
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                                        <div className="flex items-center gap-2">
                                            <div className="inline-flex items-center rounded-full border border-neutral-200">
                                                <button
                                                    type="button"
                                                    onClick={() => updateQty(item.id, item.quantity - 1)}
                                                    disabled={item.quantity <= 1}
                                                    className="p-2 text-[#174D38] hover:bg-[#FFF9EF] disabled:opacity-40"
                                                >
                                                    <Minus className="h-3.5 w-3.5" />
                                                </button>
                                                <span className="min-w-[32px] text-center text-sm font-semibold tabular-nums">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => updateQty(item.id, item.quantity + 1)}
                                                    disabled={item.quantity >= item.stock}
                                                    className="p-2 text-[#174D38] hover:bg-[#FFF9EF] disabled:opacity-40"
                                                >
                                                    <Plus className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeItem(item.id)}
                                                aria-label="Hapus item"
                                                className="rounded-xl p-2 text-neutral-400 hover:bg-rose-50 hover:text-rose-600"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <p className="text-base font-bold tabular-nums text-[#174D38]">
                                            {formatIDR(item.subtotal)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Summary */}
                        <div className="lg:col-span-4">
                            <div className="sticky top-28 rounded-2xl border border-[#174D38]/10 bg-white p-6 shadow-xs">
                                <h2 className="text-lg font-semibold text-[#174D38]">Ringkasan Belanja</h2>
                                <div className="mt-4 space-y-2.5 border-b border-neutral-100 pb-4 text-sm">
                                    <div className="flex justify-between text-neutral-600">
                                        <span>Total Item</span>
                                        <span className="font-semibold tabular-nums text-[#242424]">{cart.total_items} pcs</span>
                                    </div>
                                    <div className="flex justify-between text-neutral-600">
                                        <span>Estimasi Berat</span>
                                        <span className="font-semibold tabular-nums text-[#242424]">
                                            {(cart.total_weight / 1000).toFixed(2)} kg
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-base font-bold text-[#174D38]">
                                        <span>Subtotal Produk</span>
                                        <span className="tabular-nums">{formatIDR(cart.subtotal)}</span>
                                    </div>
                                </div>

                                <p className="mt-3 text-xs leading-relaxed text-neutral-500">
                                    Ongkos kirim akan dihitung pada halaman checkout sesuai metode pengiriman yang Anda pilih.
                                </p>

                                <Link
                                    href="/checkout"
                                    className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-white transition ${
                                        cart.has_unavailable
                                            ? 'pointer-events-none bg-neutral-300'
                                            : 'bg-[#174D38] hover:bg-[#36865B]'
                                    }`}
                                >
                                    Lanjut ke Checkout
                                    <ArrowRight className="h-4 w-4" />
                                </Link>

                                <Link
                                    href="/shop"
                                    className="mt-3 block text-center text-xs font-semibold text-[#36865B] hover:underline"
                                >
                                    Tambah Produk Lainnya
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
