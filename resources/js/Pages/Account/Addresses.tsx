import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmModal } from '@/Components/UI/ConfirmModal';
import { SeoHead } from '@/Components/UI/SeoHead';
import { AccountLayout } from '@/Layouts/AccountLayout';
import type { AddressItem } from '@/types';

export default function Addresses({ addresses }: { addresses: AddressItem[] }) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<AddressItem | null>(null);

    const form = useForm({
        label: 'Rumah',
        recipient_name: '',
        whatsapp: '',
        address_line: '',
        province: '',
        city: '',
        district: '',
        postal_code: '',
        notes: '',
        is_default: false,
    });

    const startEdit = (addr: AddressItem) => {
        setEditingId(addr.id);
        form.setData({
            label: addr.label,
            recipient_name: addr.recipient_name,
            whatsapp: addr.whatsapp,
            address_line: addr.address_line,
            province: addr.province || '',
            city: addr.city,
            district: addr.district,
            postal_code: addr.postal_code,
            notes: addr.notes || '',
            is_default: addr.is_default,
        });
    };

    const resetForm = () => {
        setEditingId(null);
        form.reset();
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingId) {
            form.put(`/account/addresses/${editingId}`, { onSuccess: resetForm });
        } else {
            form.post('/account/addresses', { onSuccess: resetForm });
        }
    };

    return (
        <AccountLayout>
            <SeoHead title="Daftar Alamat Pengiriman" />

            <div className="space-y-6">
                <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                    <h1 className="flex items-center gap-2 text-lg font-bold text-[#174D38]">
                        <Plus className="h-5 w-5 text-[#D6A84B]" />
                        {editingId ? 'Ubah Alamat Pengiriman' : 'Tambah Alamat Baru'}
                    </h1>

                    <form onSubmit={submit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Label Alamat</label>
                            <input
                                type="text"
                                required
                                value={form.data.label}
                                onChange={(e) => form.setData('label', e.target.value)}
                                placeholder="Rumah / Kantor"
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Nama Penerima</label>
                            <input
                                type="text"
                                required
                                value={form.data.recipient_name}
                                onChange={(e) => form.setData('recipient_name', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Nomor WhatsApp</label>
                            <input
                                type="tel"
                                required
                                value={form.data.whatsapp}
                                onChange={(e) => form.setData('whatsapp', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Kota / Kabupaten</label>
                            <input
                                type="text"
                                required
                                value={form.data.city}
                                onChange={(e) => form.setData('city', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Kecamatan</label>
                            <input
                                type="text"
                                required
                                value={form.data.district}
                                onChange={(e) => form.setData('district', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Kode Pos</label>
                            <input
                                type="text"
                                required
                                value={form.data.postal_code}
                                onChange={(e) => form.setData('postal_code', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Alamat Lengkap</label>
                            <textarea
                                rows={2}
                                required
                                value={form.data.address_line}
                                onChange={(e) => form.setData('address_line', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-neutral-700 sm:col-span-2">
                            <input
                                type="checkbox"
                                checked={form.data.is_default}
                                onChange={(e) => form.setData('is_default', e.target.checked)}
                                className="rounded border-neutral-300 text-[#174D38]"
                            />
                            Jadikan alamat utama
                        </label>
                        <div className="flex gap-2 sm:col-span-2">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-xl bg-[#174D38] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#36865B] disabled:opacity-50"
                            >
                                {editingId ? 'Simpan Perubahan' : 'Simpan Alamat'}
                            </button>
                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-semibold text-neutral-700"
                                >
                                    Batal
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {addresses.map((addr) => (
                        <div key={addr.id} className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs">
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-[#174D38]" />
                                    <span className="text-sm font-bold text-[#174D38]">{addr.label}</span>
                                    {addr.is_default && (
                                        <span className="rounded-full bg-[#D6A84B]/20 px-2 py-0.5 text-[10px] font-bold text-[#174D38]">
                                            Utama
                                        </span>
                                    )}
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        type="button"
                                        onClick={() => startEdit(addr)}
                                        className="rounded-lg p-1.5 text-neutral-500 hover:bg-[#FFF9EF] hover:text-[#174D38]"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(addr)}
                                        className="rounded-lg p-1.5 text-neutral-500 hover:bg-rose-50 hover:text-rose-600"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <p className="mt-2 text-sm font-semibold text-[#242424]">{addr.recipient_name}</p>
                            <p className="text-xs text-neutral-500">{addr.whatsapp}</p>
                            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                                {addr.address_line}, {addr.district}, {addr.city} {addr.postal_code}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Hapus Alamat?"
                description={`Apakah Anda yakin ingin menghapus alamat "${deleteTarget?.label}"?`}
                danger
                confirmLabel="Hapus"
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (!deleteTarget) return;
                    router.delete(`/account/addresses/${deleteTarget.id}`, {
                        onFinish: () => setDeleteTarget(null),
                    });
                }}
            />
        </AccountLayout>
    );
}
