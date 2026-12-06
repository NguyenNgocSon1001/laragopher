import { Form, Link, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';

import logo from '../../images/laragopher.svg';
import Toast from '../components/Toast';
import type { User } from '../types/order';

interface AppLayoutProps {
    title: string;
    subtitle?: string;
    activeNav: 'dashboard' | 'orders';
    actions?: ReactNode;
    children: ReactNode;
}

interface SharedProps {
    auth?: {
        user?: User | null;
    };
}

export default function AppLayout({ title, subtitle, activeNav, actions, children }: AppLayoutProps) {
    const page = usePage();
    const shared = page.props as unknown as SharedProps;
    const user = shared.auth?.user ?? null;
    const toast = typeof page.flash?.toast === 'string' ? page.flash.toast : null;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const initials = user?.name
        ? user.name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()
        : 'LG';

    const navItems = [
        {
            key: 'dashboard' as const,
            label: 'Tổng quan',
            href: '/dashboard',
            icon: (
                <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"
                    />
                </svg>
            ),
        },
        {
            key: 'orders' as const,
            label: 'Đơn hàng',
            href: '/orders',
            icon: (
                <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                </svg>
            ),
        },
    ];

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between">
            <div className="flex flex-col gap-8">
                <Link href="/dashboard" className="group flex items-center gap-3 px-2">
                    <img
                        src={logo}
                        alt="LaraGopher"
                        className="size-9 shrink-0 rounded-xl shadow-md shadow-black/40 transition-transform duration-200 group-hover:scale-105"
                    />
                    <div>
                        <p className="font-display text-base font-extrabold tracking-tight text-white">LaraGopher</p>
                        <p className="text-[11px] font-medium text-zinc-400">Quản lý bán hàng</p>
                    </div>
                </Link>

                <nav className="flex flex-col gap-1.5">
                    <p className="px-3 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">Điều hướng</p>
                    {navItems.map((item) => {
                        const active = activeNav === item.key;
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                    active
                                        ? 'bg-[#F53003]/15 text-white ring-1 ring-inset ring-[#F53003]/30'
                                        : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                }`}
                            >
                                <span className={active ? 'text-[#F53003]' : 'text-zinc-500'}>{item.icon}</span>
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
                {user && (
                    <div className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#F53003]/20 text-xs font-bold text-[#ff7354]">
                            {initials}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">{user.name}</p>
                            <p className="truncate text-xs text-zinc-400">{user.email}</p>
                        </div>
                    </div>
                )}

                <Form action="/logout" method="post">
                    {({ processing }) => (
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white disabled:opacity-60"
                        >
                            <svg
                                className="size-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={1.8}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                                />
                            </svg>
                            {processing ? 'Đang đăng xuất...' : 'Đăng xuất'}
                        </button>
                    )}
                </Form>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900 selection:bg-[#F53003]/15 selection:text-[#F53003]">
            <Toast message={toast} />
            <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-[#090B12] p-5 lg:block">
                {sidebarContent}
            </aside>

            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="fixed inset-0 bg-[#090B12]/70 backdrop-blur-xs"
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <aside className="fixed inset-y-0 left-0 z-10 w-64 border-r border-white/10 bg-[#090B12] p-5 shadow-2xl">
                        {sidebarContent}
                    </aside>
                </div>
            )}

            <div className="flex min-h-screen flex-col lg:pl-64">
                <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(true)}
                                aria-label="Mở menu"
                                className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white p-2 text-zinc-600 transition hover:bg-zinc-100 lg:hidden"
                            >
                                <svg
                                    className="size-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                                    />
                                </svg>
                            </button>
                            <div>
                                <h1 className="font-display text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
                                    {title}
                                </h1>
                                {subtitle && <p className="text-xs text-zinc-500 sm:text-sm">{subtitle}</p>}
                            </div>
                        </div>

                        {actions && <div className="flex items-center gap-2.5">{actions}</div>}
                    </div>
                </header>

                <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
                    {children}
                </main>

                <footer className="no-print mt-auto border-t border-zinc-200/80 bg-white/60">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3.5 text-xs text-zinc-500 sm:px-6 lg:px-8">
                        <p>
                            © 2026 <span className="font-semibold text-zinc-700">SonNN</span> · LaraGopher
                        </p>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-zinc-700 ring-1 ring-inset ring-zinc-200">
                            <span className="size-1.5 rounded-full bg-[#F53003]" />
                            v1.0.0-alpha
                        </span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
