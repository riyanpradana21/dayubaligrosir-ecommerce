import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { ConfirmModal } from '@/Components/UI/ConfirmModal';
import { SafeImage } from '@/Components/UI/SafeImage';
import { AdminLayout } from '@/Layouts/AdminLayout';
import type { CategoryItem } from '@/types';

export default function CategoriesIndex({ categories }: { categories: CategoryItem[] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<CategoryItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);

    const form = useForm({
        name: '',
        slug: '',
        description: '',
        image_url: '',
        image_file: null as File | null,
        is_active: true,
        sort_order: 0,
        meta_title: '',
        meta_description: '',
        _method: 'post',
    });

    const openCreate = () => {
        setEditing(null);
        form.setData({
            name: '',
            slug: '',
            description: '',
            image_url: '',
            image_file: null,
            is_active: true,
            sort_order: 0,
            meta_title: '',
            meta_description: '',
            _method: 'post',
        });
        setModalOpen(true);
    };

    const openEdit = (cat: CategoryItem) => {
        setEditing(cat);
        form.setData({
            name: cat.name,
            slug: cat.slug,
            description: cat.description || '',
            image_url: cat.image.startsWith('http') ? cat.image : '',
            image_file: null,
            is_active: cat.is_active,
            sort_order: cat.sort_order,
            meta_title: cat.meta_title || '',
            meta_description: cat.meta_description || '',
            _method: 'put',
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const url = editing ? `/admin/categories/${editing.id}` : '/admin/categories';
        form.post(url, {
            forceFormData: true,
            onSuccess: () => setModalOpen(false),
        });
    };

    return (
        <AdminLayout title="Kelola Kategori">
            <Head title="Kategori Produk — Admin" />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-neutral-600">Total {categories.length} kategori terdaftar.</p>
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#174D38] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#36865B]"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Kategori
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                    <div key={cat.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs">
                        <div className="aspect-[16/9] bg-[#FFF9EF]">
                            <SafeImage src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
                        </div>
                        <div className="p-4">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h3 className="font-bold text-[#174D38]">{cat.name}</h3>
                                    <p className="text-xs text-neutral-400">/{cat.slug} • Urutan {cat.sort_order}</p>
                                </div>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                        cat.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                                    }`}
                                >
                                    {cat.is_active ? 'Aktif' : 'Nonaktif'}
                                </span>
                            </div>
                            <p className="mt-2 line-clamp-2 text-xs text-neutral-600">{cat.description || '-'}</p>
                            <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3">
                                <span className="text-xs font-semibold text-neutral-500">
                                    {cat.products_count ?? 0} produk
                                </span>
                                <div className="flex gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(cat)}
                                        className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600 hover:bg-[#FFF9EF] hover:text-[#174D38]"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(cat)}
                                        className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600 hover:bg-rose-50 hover:text-rose-600"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[#174D38]">
                                {editing ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
                            </h2>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-neutral-400">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={submit} className="mt-4 space-y-3.5">
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Nama Kategori</label>
                                <input
                                    type="text"
                                    required
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                                {form.errors.name && <p className="mt-1 text-xs text-rose-600">{form.errors.name}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-neutral-600">Slug (Opsional)</label>
                                    <input
                                        type="text"
                                        value={form.data.slug}
                                        onChange={(e) => form.setData('slug', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-neutral-600">Urutan</label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={form.data.sort_order}
                                        onChange={(e) => form.setData('sort_order', Number(e.target.value))}
                                        className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Deskripsi</label>
                                <textarea
                                    rows={3}
                                    value={form.data.description}
                                    onChange={(e) => form.setData('description', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Upload Foto Kategori</label>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    onChange={(e) => form.setData('image_file', e.target.files?.[0] || null)}
                                    className="mt-1 w-full rounded-xl border border-dashed border-neutral-300 p-2 text-xs"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Atau URL Gambar (Unsplash)</label>
                                <input
                                    type="url"
                                    value={form.data.image_url}
                                    onChange={(e) => form.setData('image_url', e.target.value)}
                                    placeholder="https://images.unsplash.com/..."
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <label className="flex items-center gap-2 text-sm font-medium text-[#242424]">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_active}
                                    onChange={(e) => form.setData('is_active', e.target.checked)}
                                    className="rounded border-neutral-300 text-[#174D38]"
                                />
                                Kategori Aktif
                            </label>
                            <div className="flex justify-end gap-2 pt-3">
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
                                    {form.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Hapus Kategori?"
                description={`Kategori "${deleteTarget?.name}" akan dihapus.`}
                danger
                confirmLabel="Hapus"
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (!deleteTarget) return;
                    router.delete(`/admin/categories/${deleteTarget.id}`, {
                        onFinish: () => setDeleteTarget(null),
                    });
                }}
            />
        </AdminLayout>
    );
}
