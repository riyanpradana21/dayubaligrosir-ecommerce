import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Lock, Mail } from 'lucide-react';
import { InertiaBrandMark } from '@/Components/UI/BrandLogo';
import { FlashWatcher } from '@/Components/UI/ToastProvider';
import type { SharedPageProps } from '@/types';

export default function AdminLogin() {
    const { store } = usePage<SharedPageProps>().props;
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/login');
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#1B5740] to-[#113B2A] px-4 py-12">
            <Head title="Login Administrator" />
            <FlashWatcher />

            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
                <div className="text-center">
                    <div className="flex justify-center">
                        <InertiaBrandMark size="lg" />
                    </div>
                    <h1 className="mt-4 text-2xl font-semibold text-[#174D38]">Portal Admin</h1>
                    <p className="mt-1 text-sm text-neutral-600">{store.name} — Manajemen Toko & Pesanan</p>
                </div>

                <form onSubmit={submit} className="mt-6 space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-neutral-600">
                            Email Administrator
                        </label>
                        <div className="relative mt-1.5">
                            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                            <input
                                type="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="admin@dayubaligrosir.id"
                                className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                        {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-neutral-600">
                            Kata Sandi
                        </label>
                        <div className="relative mt-1.5">
                            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                            <input
                                type="password"
                                required
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="••••••••"
                                className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-full bg-[#174D38] py-3 text-sm font-semibold text-white transition hover:bg-[#36865B] disabled:opacity-50"
                    >
                        {processing ? 'Memverifikasi...' : 'Masuk Dashboard Admin'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <Link href="/" className="text-xs font-semibold text-[#36865B] hover:underline">
                        Kembali ke Beranda Toko
                    </Link>
                </div>
            </div>
        </div>
    );
}
