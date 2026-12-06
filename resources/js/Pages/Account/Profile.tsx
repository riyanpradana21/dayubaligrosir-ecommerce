import React from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { SeoHead } from '@/Components/UI/SeoHead';
import { AccountLayout } from '@/Layouts/AccountLayout';
import type { SharedPageProps } from '@/types';

export default function Profile() {
    const { auth } = usePage<SharedPageProps>().props;

    const profileForm = useForm({
        name: auth.user?.name || '',
        email: auth.user?.email || '',
        phone: auth.user?.phone || '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (e: React.FormEvent) => {
        e.preventDefault();
        profileForm.put('/account/profile');
    };

    const submitPassword = (e: React.FormEvent) => {
        e.preventDefault();
        passwordForm.put('/account/password', {
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <AccountLayout>
            <SeoHead title="Profil & Kata Sandi" />

            <div className="space-y-6">
                <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                    <h1 className="text-lg font-bold text-[#174D38]">Informasi Profil</h1>
                    <form onSubmit={submitProfile} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Nama Lengkap</label>
                            <input
                                type="text"
                                required
                                value={profileForm.data.name}
                                onChange={(e) => profileForm.setData('name', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                            {profileForm.errors.name && <p className="mt-1 text-xs text-rose-600">{profileForm.errors.name}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Email</label>
                            <input
                                type="email"
                                required
                                value={profileForm.data.email}
                                onChange={(e) => profileForm.setData('email', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                            {profileForm.errors.email && <p className="mt-1 text-xs text-rose-600">{profileForm.errors.email}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Nomor WhatsApp</label>
                            <input
                                type="tel"
                                required
                                value={profileForm.data.phone}
                                onChange={(e) => profileForm.setData('phone', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                            {profileForm.errors.phone && <p className="mt-1 text-xs text-rose-600">{profileForm.errors.phone}</p>}
                        </div>
                        <div className="sm:col-span-2">
                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="rounded-xl bg-[#174D38] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#36865B] disabled:opacity-50"
                            >
                                {profileForm.processing ? 'Menyimpan...' : 'Simpan Profil'}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="rounded-3xl border border-[#174D38]/10 bg-white p-5 shadow-2xs sm:p-6">
                    <h2 className="text-lg font-bold text-[#174D38]">Ubah Kata Sandi</h2>
                    <form onSubmit={submitPassword} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Sandi Saat Ini</label>
                            <input
                                type="password"
                                required
                                value={passwordForm.data.current_password}
                                onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                            {passwordForm.errors.current_password && (
                                <p className="mt-1 text-xs text-rose-600">{passwordForm.errors.current_password}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Sandi Baru</label>
                            <input
                                type="password"
                                required
                                minLength={8}
                                value={passwordForm.data.password}
                                onChange={(e) => passwordForm.setData('password', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                            {passwordForm.errors.password && (
                                <p className="mt-1 text-xs text-rose-600">{passwordForm.errors.password}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">Konfirmasi Sandi</label>
                            <input
                                type="password"
                                required
                                minLength={8}
                                value={passwordForm.data.password_confirmation}
                                onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        <div className="sm:col-span-3">
                            <button
                                type="submit"
                                disabled={passwordForm.processing}
                                className="rounded-xl bg-[#174D38] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#36865B] disabled:opacity-50"
                            >
                                {passwordForm.processing ? 'Memperbarui...' : 'Perbarui Kata Sandi'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AccountLayout>
    );
}
