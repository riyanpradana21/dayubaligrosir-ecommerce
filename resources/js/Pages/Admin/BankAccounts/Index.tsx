import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Landmark, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmModal } from '@/Components/UI/ConfirmModal';
import { AdminLayout } from '@/Layouts/AdminLayout';
import type { BankAccountItem } from '@/types';

export default function BankAccountsIndex({ bankAccounts }: { bankAccounts: BankAccountItem[] }) {
    const [editing, setEditing] = useState<BankAccountItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<BankAccountItem | null>(null);

    const form = useForm({
        bank_name: '',
        account_name: '',
        account_number: '',
        branch: '',
        is_active: true,
        sort_order: 0,
    });

    const startEdit = (bank: BankAccountItem) => {
        setEditing(bank);
        form.setData({
            bank_name: bank.bank_name,
            account_name: bank.account_name,
            account_number: bank.account_number,
            branch: bank.branch || '',
            is_active: bank.is_active,
            sort_order: bank.sort_order,
        });
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/bank-accounts/${editing.id}`, {
                onSuccess: () => {
                    setEditing(null);
                    form.reset();
                },
            });
        } else {
            form.post('/admin/bank-accounts', {
                onSuccess: () => form.reset(),
            });
        }
    };

    return (
        <AdminLayout title="Rekening Bank Transfer">
            <Head title="Rekening Bank — Admin" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs lg:col-span-5">
                    <h2 className="flex items-center gap-2 text-base font-bold text-[#174D38]">
                        <Plus className="h-4 w-4 text-[#D6A84B]" />
                        {editing ? 'Edit Rekening Bank' : 'Tambah Rekening Bank'}
                    </h2>
                    <form onSubmit={submit} className="mt-4 space-y-3">
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Nama Bank</label>
                            <input
                                type="text"
                                required
                                value={form.data.bank_name}
                                onChange={(e) => form.setData('bank_name', e.target.value)}
                                placeholder="Bank BCA / Mandiri / BRI"
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Nomor Rekening</label>
                            <input
                                type="text"
                                required
                                value={form.data.account_number}
                                onChange={(e) => form.setData('account_number', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-neutral-600">Nama Pemilik Rekening</label>
                            <input
                                type="text"
                                required
                                value={form.data.account_name}
                                onChange={(e) => form.setData('account_name', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold uppercase text-neutral-600">Cabang</label>
                                <input
                                    type="text"
                                    value={form.data.branch}
                                    onChange={(e) => form.setData('branch', e.target.value)}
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
                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                            />
                            Tampilkan di Checkout
                        </label>
                        <div className="flex gap-2 pt-2">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-xl bg-[#174D38] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#36865B]"
                            >
                                {editing ? 'Simpan Perubahan' : 'Simpan Rekening'}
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
                    {bankAccounts.map((bank) => (
                        <div key={bank.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs">
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF9EF] text-[#174D38]">
                                    <Landmark className="h-5 w-5 text-[#D6A84B]" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-sm font-bold text-[#174D38]">{bank.bank_name}</h3>
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                bank.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                                            }`}
                                        >
                                            {bank.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>
                                    <p className="text-base font-extrabold text-[#242424]">{bank.account_number}</p>
                                    <p className="text-xs text-neutral-600">
                                        a.n. {bank.account_name} {bank.branch ? `• Cabang ${bank.branch}` : ''}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => startEdit(bank)} className="rounded-lg p-2 text-neutral-600 hover:bg-[#FFF9EF]">
                                    <Pencil className="h-4 w-4" />
                                </button>
                                <button type="button" onClick={() => setDeleteTarget(bank)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Hapus Rekening Bank?"
                description={`Hapus rekening ${deleteTarget?.bank_name} (${deleteTarget?.account_number})?`}
                danger
                confirmLabel="Hapus"
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (!deleteTarget) return;
                    router.delete(`/admin/bank-accounts/${deleteTarget.id}`, {
                        onFinish: () => setDeleteTarget(null),
                    });
                }}
            />
        </AdminLayout>
    );
}
