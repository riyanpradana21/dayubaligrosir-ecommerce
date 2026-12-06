import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Lock, Mail, Phone, User, UserPlus } from 'lucide-react';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <StorefrontLayout>
            <SeoHead title="Daftar Akun Pelanggan" />
            <div className="mx-auto flex max-w-md flex-col px-4 py-10 sm:py-14">
                <div className="rounded-3xl border border-[#174D38]/10 bg-white p-6 shadow-sm sm:p-8">
                    <div className="text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#174D38] text-[#D6A84B]">
                            <UserPlus className="h-6 w-6" />
                        </div>
                        <h1 className="mt-4 font-serif text-2xl font-bold text-[#174D38]">Buat Akun Pelanggan</h1>
                        <p className="mt-1 text-sm text-neutral-600">
                            Daftar cepat untuk checkout, simpan alamat, dan lacak pesanan.
                        </p>
                    </div>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                Nama Lengkap
                            </label>
                            <div className="relative mt-1.5">
                                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="text"
                                    required
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Nama lengkap Anda"
                                    className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                                />
                            </div>
                            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                Email
                            </label>
                            <div className="relative mt-1.5">
                                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="email"
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="nama@email.com"
                                    className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                                />
                            </div>
                            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                Nomor WhatsApp
                            </label>
                            <div className="relative mt-1.5">
                                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="tel"
                                    required
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="081234567890"
                                    className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                                />
                            </div>
                            {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                Kata Sandi
                            </label>
                            <div className="relative mt-1.5">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="password"
                                    required
                                    minLength={8}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Minimal 8 karakter"
                                    className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                                />
                            </div>
                            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                                Konfirmasi Kata Sandi
                            </label>
                            <div className="relative mt-1.5">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="password"
                                    required
                                    minLength={8}
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="Ulangi kata sandi"
                                    className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-xl bg-[#174D38] py-3 text-sm font-bold text-white transition hover:bg-[#36865B] disabled:opacity-50"
                        >
                            {processing ? 'Mendaftarkan...' : 'Daftar Akun'}
                        </button>
                    </form>

                    <div className="mt-6 border-t border-neutral-100 pt-5 text-center text-sm text-neutral-600">
                        Sudah memiliki akun?{' '}
                        <Link href="/login" className="font-bold text-[#174D38] hover:underline">
                            Masuk
                        </Link>
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
