import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Lock, Mail, Store } from 'lucide-react';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <StorefrontLayout>
            <SeoHead title="Masuk Pelanggan" />
            <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-16">
                <div className="rounded-3xl border border-[#174D38]/10 bg-white p-6 shadow-sm sm:p-8">
                    <div className="text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#174D38] text-[#D6A84B]">
                            <Store className="h-6 w-6" />
                        </div>
                        <h1 className="mt-4 font-serif text-2xl font-bold text-[#174D38]">Masuk ke Akun Anda</h1>
                        <p className="mt-1 text-sm text-neutral-600">
                            Lanjutkan checkout dan pantau riwayat pesanan oleh-oleh Bali Anda.
                        </p>
                    </div>

                    <form onSubmit={submit} className="mt-6 space-y-4">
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
                                Kata Sandi
                            </label>
                            <div className="relative mt-1.5">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Masukkan kata sandi"
                                    className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                                />
                            </div>
                            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                        </div>

                        <label className="flex items-center gap-2 text-sm text-neutral-600">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="rounded border-neutral-300 text-[#174D38] focus:ring-[#174D38]"
                            />
                            Ingat saya
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-xl bg-[#174D38] py-3 text-sm font-bold text-white transition hover:bg-[#36865B] disabled:opacity-50"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    <div className="mt-6 border-t border-neutral-100 pt-5 text-center text-sm text-neutral-600">
                        Belum punya akun?{' '}
                        <Link href="/register" className="font-bold text-[#174D38] hover:underline">
                            Daftar Sekarang
                        </Link>
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
