import { Form, Head, Link } from '@inertiajs/react';

import laravel from '../../images/laravel.svg';

interface User {
    id: number;
    name: string;
    email: string;
}

interface Props {
    user: User;
    taskCount: number;
}

export default function Dashboard({ user, taskCount }: Props) {
    return (
        <>
            <Head title="Dashboard — Laravel for Go" />

            <div className="min-h-screen bg-zinc-50 px-6 py-8 text-zinc-900 sm:px-10">
                <div className="mx-auto flex max-w-4xl flex-col gap-8">
                    <header className="flex items-center justify-between border-b border-zinc-200 pb-6">
                        <div className="flex items-center gap-4">
                            <Link href="/dashboard">
                                <img src={laravel} alt="Laravel for Go" className="h-7 w-auto" />
                            </Link>
                            <span className="h-4 w-px bg-zinc-300" />
                            <nav className="flex items-center gap-1">
                                <Link
                                    href="/dashboard"
                                    className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/tasks"
                                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
                                >
                                    Tasks
                                </Link>
                            </nav>
                        </div>

                        <Form action="/logout" method="post">
                            {({ processing }) => (
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg border border-zinc-200 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 shadow-xs transition hover:border-zinc-300 hover:bg-zinc-100 disabled:opacity-60"
                                >
                                    {processing ? 'Signing out...' : 'Sign out'}
                                </button>
                            )}
                        </Form>
                    </header>

                    <main className="flex flex-col gap-6">
                        <div className="rounded-2xl border border-zinc-200/90 bg-white p-8 shadow-xs">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                Authenticated
                            </span>
                            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-zinc-950">
                                Hello, {user.name}
                            </h1>
                            <p className="mt-2 text-sm text-zinc-600">
                                You are signed in as <span className="font-medium text-zinc-900">{user.email}</span>.
                            </p>
                        </div>

                        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
                            <div>
                                <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">Tasks</p>
                                <p className="mt-1 font-display text-2xl font-bold text-zinc-950">{taskCount}</p>
                                <p className="mt-0.5 text-sm text-zinc-500">
                                    Create, update, filter, and complete your tasks.
                                </p>
                            </div>
                            <Link
                                href="/tasks"
                                className="inline-flex items-center justify-center rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-zinc-800"
                            >
                                Manage Tasks
                            </Link>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
