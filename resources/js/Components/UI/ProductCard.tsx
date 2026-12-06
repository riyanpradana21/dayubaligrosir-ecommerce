import { Link, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { SafeImage } from '@/Components/UI/SafeImage';
import type { ProductCardItem } from '@/types';

function formatNumberID(value: number): string {
    return new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
}

export function ProductCard({ product }: { product: ProductCardItem }) {
    const [adding, setAdding] = useState(false);
    const outOfStock = product.stock <= 0 || !product.is_active;
    const hasDiscount = product.discount_percentage > 0;

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (outOfStock || adding) return;

        setAdding(true);
        router.post(
            '/cart/add',
            { product_id: product.id, quantity: 1 },
            {
                preserveScroll: true,
                onFinish: () => setAdding(false),
            }
        );
    };

    return (
        <Link
            href={`/product/${product.slug}`}
            className="group flex h-full flex-col bg-white"
        >
            <div className="relative aspect-square w-full overflow-hidden bg-[#F4F1EB]">
                <SafeImage
                    src={product.main_image}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />

                {/* Discount Tag */}
                {hasDiscount && (
                    <span className="absolute left-2 top-2 bg-[#F3D28A] px-2 py-1 text-[10px] font-bold text-[#242424]">
                        -{product.discount_percentage}%
                    </span>
                )}

                {/* Quick Add Button */}
                {!outOfStock && (
                    <button
                        type="button"
                        onClick={handleQuickAdd}
                        disabled={adding}
                        title="Tambah cepat ke keranjang"
                        aria-label={`Tambah ${product.name} ke keranjang`}
                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center bg-white text-[#174D38] shadow-sm transition hover:bg-[#174D38] hover:text-white disabled:opacity-50"
                    >
                        <Plus className="h-4 w-4" />
                    </button>
                )}

                {/* Wholesale / Featured Tag */}
                {!outOfStock && product.is_featured && (
                    <span className="absolute bottom-0 left-0 bg-[#174D38] px-2 py-1 text-[10px] font-medium text-white">
                        Grosir
                    </span>
                )}

                {outOfStock && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#242424]">
                            Stok Habis
                        </span>
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col pt-3">
                {product.category && (
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-neutral-500">
                        {product.category.name}
                    </p>
                )}
                <h3 className="line-clamp-2 min-h-9 text-xs font-medium leading-snug text-[#242424] transition group-hover:text-[#174D38] sm:text-[13px]">
                    {product.name}
                </h3>

                <div className="mt-2">
                    <div className="flex items-baseline gap-1 text-[#242424]">
                        <span className="text-[11px] font-medium text-neutral-600">Rp</span>
                        <span className="text-sm font-bold sm:text-base">
                            {formatNumberID(product.effective_price)}
                        </span>
                    </div>
                    {hasDiscount && (
                        <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                            <span className="line-through">Rp {formatNumberID(product.price)}</span>
                        </div>
                    )}
                </div>

            </div>
        </Link>
    );
}
