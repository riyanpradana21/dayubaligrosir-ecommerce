import { Link, router } from '@inertiajs/react';
import { Check, Plus } from 'lucide-react';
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
    const [justAdded, setJustAdded] = useState(false);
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
                onSuccess: () => {
                    setJustAdded(true);
                    window.setTimeout(() => setJustAdded(false), 1200);
                },
                onFinish: () => setAdding(false),
            }
        );
    };

    return (
        <Link
            href={`/product/${product.slug}`}
            className="group flex h-full flex-col rounded-2xl border border-neutral-200/70 bg-white p-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-[0_12px_28px_-16px_rgba(29,35,32,0.18)]"
        >
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F6F4EF]">
                <SafeImage
                    src={product.main_image}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />

                {hasDiscount && (
                    <span className="absolute left-2 top-2 rounded-full bg-[#EFE7D6] px-2.5 py-0.5 text-[10px] font-semibold text-[#5A4420] shadow-2xs">
                        -{product.discount_percentage}%
                    </span>
                )}

                {!outOfStock && (
                    <button
                        type="button"
                        onClick={handleQuickAdd}
                        disabled={adding}
                        title="Tambah cepat ke keranjang"
                        aria-label={`Tambah ${product.name} ke keranjang`}
                        className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition disabled:opacity-50 ${
                            justAdded
                                ? 'bg-[#2D6A52] text-white'
                                : 'bg-white/95 text-[#1E4D3B] hover:bg-[#1E4D3B] hover:text-white'
                        }`}
                    >
                        {justAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </button>
                )}

                {!outOfStock && product.is_featured && (
                    <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-[#1E4D3B] backdrop-blur-xs">
                        Grosir
                    </span>
                )}

                {outOfStock && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
                        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#1D2320]">
                            Stok Habis
                        </span>
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col px-0.5 pb-0.5 pt-3">
                {product.category && (
                    <p className="mb-1 truncate text-[10px] font-medium text-neutral-400">
                        {product.category.name}
                    </p>
                )}
                <h3 className="line-clamp-2 min-h-9 text-xs font-medium leading-snug text-[#1D2320] transition group-hover:text-[#1E4D3B] sm:text-[13px]">
                    {product.name}
                </h3>

                <div className="mt-auto pt-2.5">
                    <div className="flex items-baseline gap-1 text-[#1D2320] tabular-nums">
                        <span className="text-[11px] font-medium text-neutral-500">Rp</span>
                        <span className="text-sm font-semibold sm:text-[15px]">
                            {formatNumberID(product.effective_price)}
                        </span>
                    </div>
                    {hasDiscount && (
                        <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 tabular-nums">
                            <span className="line-through">Rp {formatNumberID(product.price)}</span>
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}
