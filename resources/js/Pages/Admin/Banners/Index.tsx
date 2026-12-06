import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { ConfirmModal } from '@/Components/UI/ConfirmModal';
import { SafeImage } from '@/Components/UI/SafeImage';
import { AdminLayout } from '@/Layouts/AdminLayout';
import type { BannerItem } from '@/types';

export default function BannersIndex({ banners }: { banners: BannerItem[] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<BannerItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<BannerItem | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const form = useForm({
        title: '',
        subtitle: '',
        badge_text: '',
        image_file: null as File | null,
        image_url: '',
        cta_text: 'Belanja Sekarang',
        cta_url: '/shop',
        position: 'hero' as 'hero' | 'promo' | 'secondary',
        is_active: true,
        sort_order: 1,
        _method: 'post',
    });

    const openCreate = () => {
        setEditing(null);
        setPreviewUrl(null);
        form.setData({
            title: '',
            subtitle: '',
            badge_text: '',
            image_file: null,
            image_url: '',
            cta_text: 'Belanja Sekarang',
            cta_url: '/shop',
            position: 'hero',
            is_active: true,
            sort_order: 1,
            _method: 'post',
        });
        setModalOpen(true);
    };

    const openEdit = (b: BannerItem) => {
        setEditing(b);
        setPreviewUrl(b.image);
        form.setData({
            title: b.title,
            subtitle: b.subtitle || '',
            badge_text: b.badge_text || '',
            image_file: null,
            image_url: '',
            cta_text: b.cta_text || '',
            cta_url: b.cta_url || '',
            position: b.position,
            is_active: b.is_active,
            sort_order: b.sort_order,
            _method: 'put',
        });
        setModalOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.post(`/admin/banners/${editing.id}`, { forceFormData: true, onSuccess: () => setModalOpen(false) });
        } else {
            form.post('/admin/banners', { forceFormData: true, onSuccess: () => setModalOpen(false) });
        }
    };

    return (
        <AdminLayout title="Manajemen Banner Homepage">
            <Head title="Banner — Admin" />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-neutral-600">Kelola banner hero dan promosi pada halaman depan toko.</p>
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#174D38] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#36865B]"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Banner
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {banners.map((b) => (
                    <div key={b.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs">
                        <div className="aspect-[16/9] bg-[#FFF9EF]">
                            <SafeImage src={b.image} alt={b.title} className="h-full w-full object-cover" />
                        </div>
                        <div className="p-4">
                            <div className="flex items-center justify-between gap-2">
                                <span className="rounded-full bg-[#FFF9EF] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#174D38]">
                                    {b.position}
                                </span>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                        b.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                                    }`}
                                >
                                    {b.is_active ? 'Aktif' : 'Nonaktif'}
                                </span>
                            </div>
                            <h3 className="mt-2 line-clamp-2 text-sm font-bold text-[#242424]">{b.title}</h3>
                            <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{b.subtitle}</p>
                            <div className="mt-4 flex justify-end gap-2 border-t border-neutral-100 pt-3">
                                <button type="button" onClick={() => openEdit(b)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#174D38] hover:bg-[#FFF9EF]">
                                    <Pencil className="h-3.5 w-3.5" /> Edit
                                </button>
                                <button type="button" onClick={() => setDeleteTarget(b)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50">
                                    <Trash2 className="h-3.5 w-3.5" /> Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-[#174D38]">{editing ? 'Edit Banner' : 'Tambah Banner'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 hover:bg-neutral-100">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={submit} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Judul Banner</label>
                                <input type="text" required value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Subjudul</label>
                                <textarea rows={2} value={form.data.subtitle} onChange={(e) => form.setData('subtitle', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-neutral-600">Badge Teks</label>
                                    <input type="text" value={form.data.badge_text} onChange={(e) => form.setData('badge_text', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-neutral-600">Posisi</label>
                                    <select value={form.data.position} onChange={(e) => form.setData('position', e.target.value as 'hero' | 'promo' | 'secondary')} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm">
                                        <option value="hero">Hero</option>
                                        <option value="promo">Promo</option>
                                        <option value="secondary">Secondary</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-neutral-600">Teks Tombol</label>
                                    <input type="text" value={form.data.cta_text} onChange={(e) => form.setData('cta_text', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase text-neutral-600">URL Tombol</label>
                                    <input type="text" value={form.data.cta_url} onChange={(e) => form.setData('cta_url', e.target.value)} className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Upload Gambar Banner</label>
                                {previewUrl && <img src={previewUrl} alt="Preview" className="mt-2 h-28 w-full rounded-xl object-cover" />}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        form.setData('image_file', file);
                                        if (file) setPreviewUrl(URL.createObjectURL(file));
                                    }}
                                    className="mt-2 w-full rounded-xl border border-dashed border-neutral-300 px-3 py-2 text-xs"
                                />
                            </div>
                            <label className="flex items-center gap-2 text-sm">
                                <input type="checkbox" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />
                                Banner Aktif
                            </label>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-neutral-200 px-4 py-2 text-sm">Batal</button>
                                <button type="submit" disabled={form.processing} className="rounded-xl bg-[#174D38] px-5 py-2 text-sm font-bold text-white">Simpan Banner</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Hapus Banner?"
                description={`Hapus banner "${deleteTarget?.title}"?`}
                danger
                confirmLabel="Hapus"
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (!deleteTarget) return;
                    router.delete(`/admin/banners/${deleteTarget.id}`, { onFinish: () => setDeleteTarget(null) });
                }}
            />
        </AdminLayout>
    );
}
