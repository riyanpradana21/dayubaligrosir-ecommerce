import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    BadgeCheck,
    CheckCircle2,
    ChevronRight,
    MapPin,
    MessageCircle,
    Minus,
    PackageCheck,
    Plus,
    ShieldCheck,
    ShoppingBag,
    Truck,
} from 'lucide-react';
import { InertiaBrandMark } from '@/Components/UI/BrandLogo';
import { ProductCard } from '@/Components/UI/ProductCard';
import { SafeImage } from '@/Components/UI/SafeImage';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';
import { formatIDR } from '@/lib/format';
import type { ProductCardItem, ProductDetailItem, SharedPageProps } from '@/types';

interface ProductDetailProps {
    product: ProductDetailItem;
    relatedProducts: ProductCardItem[];
}

export default function ProductDetail({ product, relatedProducts }: ProductDetailProps) {
    const { store } = usePage<SharedPageProps>().props;
    const [selectedImage, setSelectedImage] = useState(product.gallery[0] || product.main_image);
    const [quantity, setQuantity] = useState(1);
    const [submitting, setSubmitting] = useState<'cart' | 'buy' | null>(null);
    const [expandedDesc, setExpandedDesc] = useState(false);

    const outOfStock = product.stock <= 0 || !product.is_active;
    const ownerWa = (store.whatsapp_owner || '6281234567890').replace(/\D+/g, '');
    const askProductUrl = `https://wa.me/${ownerWa}?text=${encodeURIComponent(
        `Halo ${store.name}, saya ingin bertanya mengenai produk ${product.name} (SKU: ${product.sku}).`
    )}`;

    const handleSubmit = (buyNow: boolean) => {
        if (outOfStock || submitting) return;
        setSubmitting(buyNow ? 'buy' : 'cart');
        router.post(
            '/cart/add',
            { product_id: product.id, quantity, buy_now: buyNow },
            {
                preserveScroll: !buyNow,
                onFinish: () => setSubmitting(null),
            }
        );
    };

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        image: product.gallery,
        description: product.short_description || product.description,
        sku: product.sku,
        offers: {
            '@type': 'Offer',
            priceCurrency: 'IDR',
            price: product.effective_price,
            availability: outOfStock ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
        },
    };

    return (
        <StorefrontLayout hideMobileBottomNav>
            <SeoHead
                title={product.meta_title || product.name}
                description={product.meta_description || product.short_description || undefined}
                image={product.main_image}
                jsonLd={jsonLd}
            />

            <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-14">
                {/* Breadcrumbs */}
                <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
                    <Link href="/" className="hover:text-[#174D38]">Beranda</Link>
                    <ChevronRight className="h-3.5 w-3.5" />
                    <Link href="/shop" className="hover:text-[#174D38]">Katalog</Link>
                    {product.category && (
                        <>
                            <ChevronRight className="h-3.5 w-3.5" />
                            <Link href={`/category/${product.category.slug}`} className="hover:text-[#174D38]">
                                {product.category.name}
                            </Link>
                        </>
                    )}
                    <ChevronRight className="h-3.5 w-3.5" />
                    <span className="truncate font-medium text-[#242424]">{product.name}</span>
                </nav>

                {/* 3-Column PDP Upper Grid */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Col 1: 1:1 Image + Thumbnails */}
                    <div className="lg:col-span-4">
                        <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-[#F6F2EA]">
                            <div className="aspect-square">
                                <SafeImage
                                    src={selectedImage}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </div>

                        {product.gallery.length > 1 && (
                            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                                {product.gallery.map((imgUrl, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setSelectedImage(imgUrl)}
                                        className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                                            selectedImage === imgUrl
                                                ? 'border-[#174D38]'
                                                : 'border-neutral-200 opacity-75 hover:opacity-100'
                                        }`}
                                    >
                                        <SafeImage
                                            src={imgUrl}
                                            alt={`${product.name} ${idx + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Col 2: Price, Title, Guarantees, Specs & Description */}
                    <div className="lg:col-span-5">
                        <div className="flex flex-wrap items-baseline gap-2.5">
                            <span className="text-2xl font-bold tabular-nums text-[#174D38] sm:text-3xl">
                                {formatIDR(product.effective_price)}
                            </span>
                            {product.discount_percentage > 0 && (
                                <>
                                    <span className="text-sm tabular-nums text-neutral-400 line-through">
                                        {formatIDR(product.price)}
                                    </span>
                                    <span className="rounded-full bg-[#F3D28A] px-2.5 py-0.5 text-[11px] font-semibold text-[#242424]">
                                        -{product.discount_percentage}%
                                    </span>
                                </>
                            )}
                        </div>

                        <h1 className="mt-2.5 text-lg font-semibold leading-snug text-[#242424] lg:text-xl">
                            {product.name}
                        </h1>

                        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-neutral-500">
                            <span>Terjual {product.sold_count}</span>
                            <span>•</span>
                            <span className={outOfStock ? 'font-semibold text-rose-600' : 'font-semibold text-[#36865B]'}>
                                {outOfStock ? 'Stok Habis' : `Stok: ${product.stock}`}
                            </span>
                            <span>•</span>
                            <span>SKU: {product.sku}</span>
                        </div>

                        <div className="mt-4 space-y-2 border-y border-neutral-100 py-3.5 text-xs">
                            {product.category && (
                                <div className="flex gap-2">
                                    <span className="w-20 text-neutral-400">Kategori</span>
                                    <Link
                                        href={`/category/${product.category.slug}`}
                                        className="font-semibold text-[#174D38] hover:underline"
                                    >
                                        {product.category.name}
                                    </Link>
                                </div>
                            )}
                            <div className="flex gap-2">
                                <span className="w-20 text-neutral-400">Berat</span>
                                <span className="font-medium text-[#242424]">{product.weight} gram</span>
                            </div>
                        </div>

                        {/* 3 Store Guarantees */}
                        <div className="mt-4 space-y-3">
                            <div className="flex items-start gap-3">
                                <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#174D38]" />
                                <div>
                                    <p className="text-xs font-semibold text-[#242424]">Disediakan {store.name}</p>
                                    <p className="text-[11px] text-neutral-500">
                                        Stok disiapkan langsung dari gudang Denpasar, Bali.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#174D38]" />
                                <div>
                                    <p className="text-xs font-semibold text-[#242424]">Produk Asli Pengrajin Bali</p>
                                    <p className="text-[11px] text-neutral-500">
                                        Busana, kamen, kipas, dan kerajinan dikurasi langsung dari perajin lokal.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#174D38]" />
                                <div>
                                    <p className="text-xs font-semibold text-[#242424]">Pengemasan Rapi & Aman</p>
                                    <p className="text-[11px] text-neutral-500">
                                        Pembelian eceran maupun partai grosir dikemas aman ke seluruh Indonesia.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="mt-6 border-t border-neutral-100 pt-4">
                            <h2 className="text-sm font-semibold text-[#242424]">Deskripsi Produk</h2>
                            {product.short_description && (
                                <p className="mt-2 text-xs font-medium text-neutral-700">
                                    {product.short_description}
                                </p>
                            )}
                            {product.description && (
                                <div className="mt-2">
                                    <p
                                        className={`whitespace-pre-line text-xs leading-relaxed text-neutral-600 ${
                                            expandedDesc ? '' : 'line-clamp-4'
                                        }`}
                                    >
                                        {product.description}
                                    </p>
                                    {product.description.length > 160 && (
                                        <button
                                            type="button"
                                            onClick={() => setExpandedDesc((v) => !v)}
                                            className="mt-1.5 text-xs font-semibold text-[#174D38] hover:underline"
                                        >
                                            {expandedDesc ? 'Tutup' : 'Selengkapnya...'}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Col 3: Inline Purchase Box (Desktop) + Store & Shipping Cards */}
                    <div className="space-y-4 lg:col-span-3">
                        <div className="hidden rounded-2xl border border-[#174D38]/15 bg-white p-4 shadow-2xs lg:block">
                            <p className="text-xs font-semibold text-[#242424]">Atur Jumlah Pembelian</p>
                            <div className="mt-3 flex items-center justify-between gap-2">
                                <div className="inline-flex items-center rounded-full border border-neutral-200 bg-white">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        disabled={outOfStock || quantity <= 1}
                                        aria-label="Kurangi jumlah"
                                        className="p-2 text-[#174D38] hover:bg-neutral-50 disabled:opacity-40"
                                    >
                                        <Minus className="h-3.5 w-3.5" />
                                    </button>
                                    <span className="min-w-[32px] text-center text-xs font-semibold tabular-nums">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                                        disabled={outOfStock || quantity >= product.stock}
                                        aria-label="Tambah jumlah"
                                        className="p-2 text-[#174D38] hover:bg-neutral-50 disabled:opacity-40"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                                <span className="text-[11px] text-neutral-500">
                                    Stok: <strong className="text-[#242424]">{product.stock}</strong>
                                </span>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
                                <span className="text-xs text-neutral-500">Subtotal</span>
                                <span className="text-base font-bold tabular-nums text-[#174D38]">
                                    {formatIDR(product.effective_price * quantity)}
                                </span>
                            </div>

                            <div className="mt-3.5 space-y-2">
                                <button
                                    type="button"
                                    disabled={outOfStock || submitting !== null}
                                    onClick={() => handleSubmit(true)}
                                    className="w-full rounded-full bg-[#174D38] py-2.5 text-xs font-semibold text-white transition hover:bg-[#36865B] disabled:opacity-50"
                                >
                                    {outOfStock ? 'Stok Habis' : submitting === 'buy' ? 'Memproses...' : 'Beli Sekarang'}
                                </button>
                                <button
                                    type="button"
                                    disabled={outOfStock || submitting !== null}
                                    onClick={() => handleSubmit(false)}
                                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#174D38] bg-white py-2.5 text-xs font-semibold text-[#174D38] transition hover:bg-[#FFF9EF] disabled:opacity-50"
                                >
                                    <ShoppingBag className="h-3.5 w-3.5" />
                                    {submitting === 'cart' ? 'Menambah...' : 'Tambah ke Keranjang'}
                                </button>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-neutral-200/80 bg-white p-4">
                            <div className="flex items-center gap-3">
                                <InertiaBrandMark size="md" />
                                <div>
                                    <p className="text-sm font-semibold text-[#242424]">{store.name}</p>
                                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#36865B]">
                                        <CheckCircle2 className="h-3 w-3" />
                                        Resmi & Terverifikasi
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4 space-y-2 border-t border-neutral-100 pt-3 text-xs text-neutral-600">
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-3.5 w-3.5 text-[#174D38]" />
                                    <span>Lokasi Gudang: Denpasar, Bali</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <PackageCheck className="h-3.5 w-3.5 text-[#174D38]" />
                                    <span>Transfer Bank Manual</span>
                                </div>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-2">
                                <a
                                    href={askProductUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#174D38] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#36865B]"
                                >
                                    <MessageCircle className="h-3.5 w-3.5" />
                                    Tanya Penjual (WA)
                                </a>
                                <Link
                                    href="/shop"
                                    className="inline-flex items-center justify-center rounded-full border border-neutral-200 px-4 py-2 text-xs font-semibold text-[#242424] transition hover:border-[#174D38] hover:text-[#174D38]"
                                >
                                    Lihat Semua Produk
                                </Link>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-neutral-200/80 bg-[#FFF9EF]/60 p-4">
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#242424]">
                                <Truck className="h-4 w-4 text-[#174D38]" />
                                Metode Pengiriman
                            </p>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-neutral-600">
                                Tersedia JNE Reguler, J&amp;T Express, Kargo Grosir Bali, dan Ambil di Toko (Denpasar).
                            </p>
                        </div>
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <section className="mt-10 border-t border-neutral-100 pt-8">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-[#242424] sm:text-lg">
                                Lainnya di {store.name}
                            </h2>
                            <Link href="/shop" className="text-xs font-semibold text-[#174D38] hover:underline">
                                Lihat Semua
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                            {relatedProducts.map((item) => (
                                <ProductCard key={item.id} product={item} />
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Sticky Bottom Purchase Bar (Mobile & Tablet) */}
            <div className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md lg:hidden">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
                    <div className="inline-flex items-center rounded-full border border-neutral-200 bg-white">
                        <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            disabled={outOfStock || quantity <= 1}
                            aria-label="Kurangi jumlah"
                            className="p-2 text-[#174D38] hover:bg-neutral-50 disabled:opacity-40"
                        >
                            <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center text-xs font-semibold tabular-nums">{quantity}</span>
                        <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                            disabled={outOfStock || quantity >= product.stock}
                            aria-label="Tambah jumlah"
                            className="p-2 text-[#174D38] hover:bg-neutral-50 disabled:opacity-40"
                        >
                            <Plus className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    <div className="hidden text-right sm:block">
                        <p className="text-[10px] text-neutral-500">Total Harga</p>
                        <p className="text-sm font-bold tabular-nums text-[#174D38]">
                            {formatIDR(product.effective_price * quantity)}
                        </p>
                    </div>

                    <div className="flex flex-1 items-center justify-end gap-2">
                        <button
                            type="button"
                            disabled={outOfStock || submitting !== null}
                            onClick={() => handleSubmit(false)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#174D38] bg-white px-3.5 py-2 text-xs font-semibold text-[#174D38] transition hover:bg-[#FFF9EF] disabled:opacity-50 sm:px-5"
                        >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>{submitting === 'cart' ? 'Menambah...' : 'Keranjang'}</span>
                        </button>
                        <button
                            type="button"
                            disabled={outOfStock || submitting !== null}
                            onClick={() => handleSubmit(true)}
                            className="inline-flex items-center justify-center rounded-full bg-[#174D38] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#36865B] disabled:opacity-50 sm:px-6"
                        >
                            {outOfStock ? 'Habis' : submitting === 'buy' ? 'Memproses...' : 'Beli Sekarang'}
                        </button>
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
