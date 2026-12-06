import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Boxes, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { ConfirmModal } from '@/Components/UI/ConfirmModal';
import { Pagination } from '@/Components/UI/Pagination';
import { SafeImage } from '@/Components/UI/SafeImage';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatIDR } from '@/lib/format';
import type { PaginatedData, ProductDetailItem } from '@/types';

interface ProductsIndexProps {
    products: PaginatedData<ProductDetailItem>;
    categories: { id: number; name: string }[];
    filters: { search: string; category_id: string; status: string };
}

export default function ProductsIndex({ products, categories, filters }: ProductsIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<ProductDetailItem | null>(null);
    const [stockTarget, setStockTarget] = useState<ProductDetailItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ProductDetailItem | null>(null);

    const form = useForm({
        category_id: categories[0]?.id ?? '',
        name: '',
        slug: '',
        sku: '',
        short_description: '',
        description: '',
        price: '',
        discount_price: '',
        stock: 0,
        low_stock_threshold: 5,
        weight: 250,
        main_image_url: '',
        main_image_file: null as File | null,
        gallery_files: [] as File[],
        is_active: true,
        is_featured: false,
        meta_title: '',
        meta_description: '',
        _method: 'post',
    });

    const stockForm = useForm({
        adjustment: 10,
        notes: '',
    });

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        router.get('/admin/products', merged, { preserveState: true, preserveScroll: true });
    };

    const openCreate = () => {
        setEditing(null);
        form.setData({
            category_id: categories[0]?.id ?? '',
            name: '',
            slug: '',
            sku: '',
            short_description: '',
            description: '',
            price: '',
            discount_price: '',
            stock: 10,
            low_stock_threshold: 5,
            weight: 250,
            main_image_url: '',
            main_image_file: null,
            gallery_files: [],
            is_active: true,
            is_featured: false,
            meta_title: '',
            meta_description: '',
            _method: 'post',
        });
        setModalOpen(true);
    };

    const openEdit = (p: ProductDetailItem) => {
        setEditing(p);
        form.setData({
            category_id: p.category_id ?? p.category?.id ?? categories[0]?.id ?? '',
            name: p.name,
            slug: p.slug,
            sku: p.sku,
            short_description: p.short_description || '',
            description: p.description || '',
            price: String(p.price),
            discount_price: p.discount_price !== null ? String(p.discount_price) : '',
            stock: p.stock,
            low_stock_threshold: p.low_stock_threshold,
            weight: p.weight,
            main_image_url: p.main_image.startsWith('http') ? p.main_image : '',
            main_image_file: null,
            gallery_files: [],
            is_active: p.is_active,
            is_featured: p.is_featured,
            meta_title: p.meta_title || '',
            meta_description: p.meta_description || '',
            _method: 'put',
        });
        setModalOpen(true);
    };

    const submitProduct = (e: React.FormEvent) => {
        e.preventDefault();
        const url = editing ? `/admin/products/${editing.id}` : '/admin/products';
        form.post(url, {
            forceFormData: true,
            onSuccess: () => setModalOpen(false),
        });
    };

    const submitStock = (e: React.FormEvent) => {
        e.preventDefault();
        if (!stockTarget) return;
        stockForm.post(`/admin/products/${stockTarget.id}/adjust-stock`, {
            onSuccess: () => {
                setStockTarget(null);
                stockForm.reset();
            },
        });
    };

    return (
        <AdminLayout title="Kelola Produk & Stok">
            <Head title="Produk — Admin" />

            {/* Toolbar */}
            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 flex-wrap gap-2.5">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilter({ search });
                        }}
                        className="relative min-w-[200px] flex-1"
                    >
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama atau SKU..."
                            className="w-full rounded-xl border border-neutral-200 py-2 pl-9 pr-3 text-sm"
                        />
                    </form>

                    <select
                        value={filters.category_id || 'all'}
                        onChange={(e) => applyFilter({ category_id: e.target.value })}
                        className="rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                    >
                        <option value="all">Semua Kategori</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>

                    <select
                        value={filters.status || 'all'}
                        onChange={(e) => applyFilter({ status: e.target.value })}
                        className="rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                    >
                        <option value="all">Semua Status</option>
                        <option value="active">Aktif</option>
                        <option value="inactive">Nonaktif</option>
                        <option value="low_stock">Stok Menipis</option>
                        <option value="out_of_stock">Stok Habis</option>
                    </select>
                </div>

                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#174D38] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#36865B]"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Produk
                </button>
            </div>

            {/* Responsive Table (desktop) + Cards (mobile) */}
            <div className="hidden overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs md:block">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-neutral-200 bg-[#FFF9EF] text-xs uppercase text-neutral-600">
                            <tr>
                                <th className="px-4 py-3">Produk</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">Harga</th>
                                <th className="px-4 py-3">Stok</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                            {products.data.map((p) => (
                                <tr key={p.id} className="hover:bg-neutral-50/70">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <SafeImage
                                                src={p.main_image}
                                                alt={p.name}
                                                className="h-12 w-12 shrink-0 rounded-xl object-cover"
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate font-bold text-[#242424]">{p.name}</p>
                                                <p className="text-xs text-neutral-500">SKU: {p.sku}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs font-medium text-neutral-600">
                                        {p.category?.name || '-'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="font-bold text-[#174D38]">{formatIDR(p.effective_price)}</p>
                                        {p.discount_price !== null && (
                                            <p className="text-xs text-neutral-400 line-through">{formatIDR(p.price)}</p>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                                p.stock <= 0
                                                    ? 'bg-rose-100 text-rose-700'
                                                    : p.stock <= p.low_stock_threshold
                                                    ? 'bg-amber-100 text-amber-800'
                                                    : 'bg-emerald-50 text-emerald-700'
                                            }`}
                                        >
                                            {p.stock} unit
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs">
                                        <div className="flex flex-wrap gap-1">
                                            <span
                                                className={`rounded-full px-2 py-0.5 font-semibold ${
                                                    p.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                                                }`}
                                            >
                                                {p.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                            {p.is_featured && (
                                                <span className="rounded-full bg-[#D6A84B]/25 px-2 py-0.5 font-semibold text-[#174D38]">
                                                    Unggulan
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="inline-flex gap-1.5">
                                            <button
                                                type="button"
                                                title="Sesuaikan Stok"
                                                onClick={() => {
                                                    setStockTarget(p);
                                                    stockForm.setData({ adjustment: 10, notes: '' });
                                                }}
                                                className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600 hover:bg-[#FFF9EF] hover:text-[#174D38]"
                                            >
                                                <Boxes className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                title="Ubah Produk"
                                                onClick={() => openEdit(p)}
                                                className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600 hover:bg-[#FFF9EF] hover:text-[#174D38]"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                title="Hapus Produk"
                                                onClick={() => setDeleteTarget(p)}
                                                className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600 hover:bg-rose-50 hover:text-rose-600"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {products.data.map((p) => (
                    <div key={p.id} className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xs">
                        <div className="flex gap-3">
                            <SafeImage src={p.main_image} alt={p.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-bold text-[#242424]">{p.name}</p>
                                <p className="text-xs text-neutral-500">{p.sku} • {p.category?.name}</p>
                                <p className="mt-1 text-sm font-extrabold text-[#174D38]">{formatIDR(p.effective_price)}</p>
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
                            <span className="text-xs font-bold">Stok: {p.stock}</span>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setStockTarget(p)} className="rounded-lg border px-2.5 py-1 text-xs font-semibold">
                                    Stok
                                </button>
                                <button type="button" onClick={() => openEdit(p)} className="rounded-lg border px-2.5 py-1 text-xs font-semibold">
                                    Ubah
                                </button>
                                <button type="button" onClick={() => setDeleteTarget(p)} className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600">
                                    Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <Pagination links={products.links} />

            {/* Create / Edit Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[#174D38]">
                                {editing ? 'Ubah Produk' : 'Tambah Produk Baru'}
                            </h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-neutral-400">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submitProduct} className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold uppercase text-neutral-600">Nama Produk</label>
                                <input
                                    type="text"
                                    required
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                                {form.errors.name && <p className="mt-1 text-xs text-rose-600">{form.errors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Kategori</label>
                                <select
                                    required
                                    value={form.data.category_id}
                                    onChange={(e) => form.setData('category_id', Number(e.target.value))}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">SKU</label>
                                <input
                                    type="text"
                                    required
                                    value={form.data.sku}
                                    onChange={(e) => form.setData('sku', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                                {form.errors.sku && <p className="mt-1 text-xs text-rose-600">{form.errors.sku}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Harga Normal (Rp)</label>
                                <input
                                    type="number"
                                    required
                                    min={0}
                                    value={form.data.price}
                                    onChange={(e) => form.setData('price', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Harga Diskon (Opsional)</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={form.data.discount_price}
                                    onChange={(e) => form.setData('discount_price', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                                {form.errors.discount_price && (
                                    <p className="mt-1 text-xs text-rose-600">{form.errors.discount_price}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Stok</label>
                                <input
                                    type="number"
                                    required
                                    min={0}
                                    value={form.data.stock}
                                    onChange={(e) => form.setData('stock', Number(e.target.value))}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Berat (Gram)</label>
                                <input
                                    type="number"
                                    required
                                    min={1}
                                    value={form.data.weight}
                                    onChange={(e) => form.setData('weight', Number(e.target.value))}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold uppercase text-neutral-600">Deskripsi Singkat</label>
                                <input
                                    type="text"
                                    value={form.data.short_description}
                                    onChange={(e) => form.setData('short_description', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold uppercase text-neutral-600">Deskripsi Lengkap</label>
                                <textarea
                                    rows={3}
                                    value={form.data.description}
                                    onChange={(e) => form.setData('description', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Upload Foto Utama</label>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    onChange={(e) => form.setData('main_image_file', e.target.files?.[0] || null)}
                                    className="mt-1 w-full rounded-xl border border-dashed border-neutral-300 p-2 text-xs"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Atau URL Foto Utama</label>
                                <input
                                    type="url"
                                    value={form.data.main_image_url}
                                    onChange={(e) => form.setData('main_image_url', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold uppercase text-neutral-600">Tambah Foto Galeri (Multi)</label>
                                <input
                                    type="file"
                                    multiple
                                    accept=".jpg,.jpeg,.png,.webp"
                                    onChange={(e) => form.setData('gallery_files', Array.from(e.target.files || []))}
                                    className="mt-1 w-full rounded-xl border border-dashed border-neutral-300 p-2 text-xs"
                                />
                            </div>
                            <div className="flex items-center gap-6 sm:col-span-2">
                                <label className="flex items-center gap-2 text-sm font-medium">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_active}
                                        onChange={(e) => form.setData('is_active', e.target.checked)}
                                    />
                                    Produk Aktif
                                </label>
                                <label className="flex items-center gap-2 text-sm font-medium">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_featured}
                                        onChange={(e) => form.setData('is_featured', e.target.checked)}
                                    />
                                    Tampilkan di Produk Unggulan
                                </label>
                            </div>
                            <div className="flex justify-end gap-2 pt-3 sm:col-span-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="rounded-xl bg-[#174D38] px-5 py-2 text-sm font-bold text-white hover:bg-[#36865B]"
                                >
                                    {form.processing ? 'Menyimpan...' : 'Simpan Produk'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Adjust Stock Modal */}
            {stockTarget && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
                        <h2 className="text-lg font-bold text-[#174D38]">Sesuaikan Stok: {stockTarget.name}</h2>
                        <p className="mt-1 text-xs text-neutral-500">Stok saat ini: {stockTarget.stock} unit</p>
                        <form onSubmit={submitStock} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">
                                    Perubahan (+ tambah / - kurangi)
                                </label>
                                <input
                                    type="number"
                                    required
                                    value={stockForm.data.adjustment}
                                    onChange={(e) => stockForm.setData('adjustment', Number(e.target.value))}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Catatan</label>
                                <input
                                    type="text"
                                    value={stockForm.data.notes}
                                    onChange={(e) => stockForm.setData('notes', e.target.value)}
                                    placeholder="Contoh: Restock harian dari pengrajin"
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setStockTarget(null)}
                                    className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={stockForm.processing}
                                    className="rounded-xl bg-[#174D38] px-5 py-2 text-sm font-bold text-white"
                                >
                                    Simpan Stok
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Hapus Produk?"
                description={`Produk "${deleteTarget?.name}" akan dihapus (atau diarsipkan jika sudah memiliki riwayat transaksi).`}
                danger
                confirmLabel="Hapus"
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (!deleteTarget) return;
                    router.delete(`/admin/products/${deleteTarget.id}`, {
                        onFinish: () => setDeleteTarget(null),
                    });
                }}
            />
        </AdminLayout>
    );
}
