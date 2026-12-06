import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, Truck } from 'lucide-react';
import { ConfirmModal } from '@/Components/UI/ConfirmModal';
import { AdminLayout } from '@/Layouts/AdminLayout';
import { formatIDR } from '@/lib/format';
import type { ShippingMethodItem } from '@/types';

export default function ShippingMethodsIndex({ shippingMethods }: { shippingMethods: ShippingMethodItem[] }) {
    const [editing, setEditing] = useState<ShippingMethodItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ShippingMethodItem | null>(null);

    const form = useForm({
        name: '',
        code: '',
        description: '',
        base_cost: '0',
        estimated_days: '',
        is_active: true,
        sort_order: 0,
    });

    const startEdit = (m: ShippingMethodItem) => {
        setEditing(m);
        form.setData({
            name: m.name,
            code: m.code,
            description: m.description || '',
            base_cost: String(m.base_cost),
            estimated_days: m.estimated_days || '',
            is_active: m.is_active,
            sort_order: m.sort_order,
        });
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/shipping-methods/${editing.id}`, {
                onSuccess: () => {
                    setEditing(null);
                    form.reset();
                },
            });
        } else {
            form.post('/admin/shipping-methods', { onSuccess: () => form.reset() });
        }
    };

    return (
        <AdminLayout title="Metode Pengiriman">
            <Head title="Metode Pengiriman — Admin" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs lg:col-span-5">
                    <h2 className="flex items-center gap-2 text-base font-bold text-[#174D38]">
                        <Plus className="h-4 w-4 text-[#D6A84B]" />
                        {editing ? 'Edit Metode Pengiriman' : 'Tambah Metode Pengiriman'}
                    </h2>
                    <form onSubmit={submit} className="mt-4 space-y-3">
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Nama Kurir / Layanan</label>
                            <input
                                type="text"
                                required
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Biaya Ongkir (Rp)</label>
                                <input
                                    type="number"
                                    required
                                    min={0}
                                    value={form.data.base_cost}
                                    onChange={(e) => form.setData('base_cost', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Estimasi</label>
                                <input
                                    type="text"
                                    value={form.data.estimated_days}
                                    onChange={(e) => form.setData('estimated_days', e.target.value)}
                                    placeholder="2-3 hari kerja"
                                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Deskripsi</label>
                            <textarea
                                rows={2}
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                            />
                            Aktif di Checkout
                        </label>
                        <div className="flex gap-2 pt-2">
                            <button type="submit" disabled={form.processing} className="rounded-xl bg-[#174D38] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#36865B]">
                                {editing ? 'Simpan Perubahan' : 'Simpan Metode'}
                            </button>
                            {editing && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditing(null);
                                        form.reset();
                                    }}
                                    className="rounded-xl border border-neutral-200 px-4 py-2.5 text-sm"
                                >
                                    Batal
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="space-y-3 lg:col-span-7">
                    {shippingMethods.map((m) => (
                        <div key={m.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF9EF] text-[#174D38]">
                                    <Truck className="h-5 w-5 text-[#D6A84B]" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-sm font-bold text-[#174D38]">{m.name}</h3>
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                m.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                                            }`}
                                        >
                                            {m.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>
                                    <p className="text-base font-extrabold text-[#242424]">
                                        {Number(m.base_cost) === 0 ? 'Gratis' : formatIDR(m.base_cost)}
                                    </p>
                                    <p className="text-xs text-neutral-600">{m.description || m.estimated_days}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => startEdit(m)} className="rounded-lg p-2 text-neutral-600 hover:bg-[#FFF9EF]">
                                    <Pencil className="h-4 w-4" />
                                </button>
                                <button type="button" onClick={() => setDeleteTarget(m)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Hapus Metode Pengiriman?"
                description={`Hapus metode pengiriman "${deleteTarget?.name}"?`}
                danger
                confirmLabel="Hapus"
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (!deleteTarget) return;
                    router.delete(`/admin/shipping-methods/${deleteTarget.id}`, {
                        onFinish: () => setDeleteTarget(null),
                    });
                }}
            />
        </AdminLayout>
    );
}
