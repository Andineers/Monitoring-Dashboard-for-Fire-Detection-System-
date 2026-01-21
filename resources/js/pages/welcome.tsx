import { dashboard, login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Lottie from 'react-lottie';
import animationData from '../../../public/Fireman.json';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<SharedData>().props;
    const [menuOpen, setMenuOpen] = useState(false);

    const defaultOptions = {
        loop: true,
        autoplay: true,
        animationData: animationData,
        rendererSettings: {
            preserveAspectRatio: 'xMidYMid slice',
        },
    };

    return (
        <>
            <Head title="Welcome">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600"
                    rel="stylesheet"
                />
            </Head>

            <div className="flex min-h-screen flex-col items-center bg-[#FDFDFC] px-4 py-6 text-[#1b1b18] lg:px-8 dark:bg-[#0a0a0a]">
                {/* HEADER */}
                <header className="mb-12 flex w-full max-w-5xl items-center justify-between">
                    {/* Logo + Company Name */}
                    <div className="flex items-center gap-3">
                        <img
                            src="/logoPt.png"
                            alt="Logo PT Sinar Perkasa Abadi"
                            className="h-10 w-10 object-contain drop-shadow-sm sm:h-12 sm:w-12"
                        />
                        <h1 className="text-lg font-semibold tracking-wide text-orange-600 sm:text-xl">
                            PT. Sinar Perkasa Abadi
                        </h1>
                    </div>

                    {/* Desktop Menu */}
                    <nav className="hidden items-center gap-4 text-sm sm:flex">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="rounded-md border px-5 py-2 hover:bg-gray-100 dark:text-white dark:hover:bg-[#1f1f1f]"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="rounded-md px-5 py-2 hover:bg-gray-100 dark:text-white dark:hover:bg-[#1f1f1f]"
                                >
                                    Log in
                                </Link>

                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="rounded-md border px-5 py-2 hover:bg-gray-100 dark:text-white dark:hover:bg-[#1f1f1f]"
                                    >
                                        Register
                                    </Link>
                                )}
                            </>
                        )}
                    </nav>

                    {/* Mobile Menu Button */}
                    <button
                        className="rounded-md border p-2 sm:hidden dark:border-gray-700 dark:text-white"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        ☰
                    </button>
                </header>

                {/* MOBILE MENU DROPDOWN */}
                {menuOpen && (
                    <div className="mb-8 w-full max-w-5xl sm:hidden">
                        <nav className="hidden items-center gap-4 text-sm sm:flex">
                            {auth.user ? (
                        <Link
                                href={auth.user.role === 'kepala_produksi' ? route('kepala.dashboard') : route('dashboard')}
                                className="..."
                            >
                                Dashboard
                            </Link>
                            ) : (
                                <>
                                    <Link href={route('login')}>Log in</Link>
                                    {canRegister && <Link href={route('register')}>Register</Link>}
                                </>
                            )}
                        </nav>
                    </div>
                )}

                {/* HERO */}
                <section className="mb-12 w-full max-w-4xl px-2 text-center">
                    <h2 className="mb-3 text-3xl leading-tight font-bold sm:text-4xl dark:text-white">
                        Dashboard Monitoring Kebakaran
                    </h2>
                    <h3 className="mb-4 text-xl font-semibold text-[#e64a19] sm:text-2xl dark:text-[#d73d0fef]">
                        PT Sinar Perkasa Abadi
                    </h3>
                    <p className="mx-auto max-w-xl text-sm leading-relaxed text-gray-600 sm:text-base dark:text-gray-300">
                        Sistem ini membantu memantau kondisi lingkungan secara
                        real-time untuk mendeteksi potensi kebakaran lebih awal.
                        Dengan data sensor yang akurat, pengguna dapat mengambil
                        tindakan cepat guna mencegah kerusakan signifikan.
                    </p>
                    <div className="mt-16">
                        <Lottie
                            options={defaultOptions}
                            height={300}
                            width={300}
                        />
                    </div>
                </section>

                {/* FOOTER */}
                <footer className="mt-auto py-6 text-xs text-gray-500 sm:text-sm dark:text-gray-400">
                    © {new Date().getFullYear()} PT Sinar Perkasa Abadi
                </footer>
            </div>
        </>
    );
}
