import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Lock, Mail } from 'lucide-react';
import { InertiaBrandMark } from '@/Components/UI/BrandLogo';
import { SeoHead } from '@/Components/UI/SeoHead';
import { StorefrontLayout } from '@/Layouts/StorefrontLayout';

interface LoginProps {
    googleLoginEnabled?: boolean;
}

export default function Login({ googleLoginEnabled = false }: LoginProps) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });
    const googleButtonClassName =
        'mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-neutral-200 bg-white py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174D38] disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500 disabled:hover:bg-neutral-50';
    const googleButtonContent = (
        <>
            <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.05 46.98 31.9 46.98 24.55Z" />
                <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
            </svg>
            Masuk dengan Google
        </>
    );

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
                        <div className="flex justify-center">
                            <InertiaBrandMark size="lg" />
                        </div>
                        <h1 className="mt-4 text-2xl font-semibold text-[#174D38]">Masuk ke Akun Anda</h1>
                        <p className="mt-1 text-sm text-neutral-600">
                            Lanjutkan checkout dan pantau riwayat pesanan oleh-oleh Bali Anda.
                        </p>
                    </div>

                    {errors.google && (
                        <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
                            {errors.google}
                        </p>
                    )}

                    {googleLoginEnabled ? (
                        <a href="/auth/google" className={googleButtonClassName}>
                            {googleButtonContent}
                        </a>
                    ) : (
                        <>
                            <button type="button" disabled className={googleButtonClassName}>
                                {googleButtonContent}
                            </button>
                            <p role="status" className="mt-2 text-center text-xs text-neutral-500">
                                Login Google aktif setelah kredensial environment dikonfigurasi.
                            </p>
                        </>
                    )}

                    <div className="my-5 flex items-center gap-3 text-xs text-neutral-400">
                        <span className="h-px flex-1 bg-neutral-200" />
                        atau masuk dengan email
                        <span className="h-px flex-1 bg-neutral-200" />
                    </div>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-neutral-600">Email</label>
                            <div className="relative mt-1.5">
                                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="email"
                                    id="email"
                                    required
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="nama@email.com"
                                    aria-invalid={Boolean(errors.email)}
                                    className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                                />
                            </div>
                            {errors.email && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-medium text-neutral-600">Kata Sandi</label>
                            <div className="relative mt-1.5">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="password"
                                    id="password"
                                    required
                                    autoComplete="current-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Masukkan kata sandi"
                                    aria-invalid={Boolean(errors.password)}
                                    className="w-full rounded-xl border border-neutral-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#174D38] focus:outline-none"
                                />
                            </div>
                            {errors.password && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.password}</p>}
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
                            className="w-full rounded-full bg-[#174D38] py-3 text-sm font-semibold text-white transition hover:bg-[#36865B] disabled:opacity-50"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    <div className="mt-6 border-t border-neutral-100 pt-5 text-center text-sm text-neutral-600">
                        Belum punya akun?{' '}
                        <Link href="/register" className="font-semibold text-[#174D38] hover:underline">
                            Daftar Sekarang
                        </Link>
                    </div>
                </div>
            </div>
        </StorefrontLayout>
    );
}
