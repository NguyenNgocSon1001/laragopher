import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

import laravel from '../../../images/laravel.svg';

type TaskStatus = 'todo' | 'in_progress' | 'done';

interface Task {
    id: number;
    title: string;
    description: string | null;
    status: TaskStatus;
    created_at: string;
    updated_at: string;
}

interface Props {
    tasks: Task[];
    status: TaskStatus | '';
}

const STATUS_META: Record<TaskStatus, { label: string; badge: string; dot: string }> = {
    todo: {
        label: 'To do',
        badge: 'bg-zinc-100 text-zinc-700',
        dot: 'bg-zinc-400',
    },
    in_progress: {
        label: 'In progress',
        badge: 'bg-amber-50 text-amber-700',
        dot: 'bg-amber-500',
    },
    done: {
        label: 'Done',
        badge: 'bg-emerald-50 text-emerald-700',
        dot: 'bg-emerald-500',
    },
};

const FILTERS: { value: TaskStatus | ''; label: string; href: string }[] = [
    { value: '', label: 'All', href: '/tasks' },
    { value: 'todo', label: 'To do', href: '/tasks?status=todo' },
    { value: 'in_progress', label: 'In progress', href: '/tasks?status=in_progress' },
    { value: 'done', label: 'Done', href: '/tasks?status=done' },
];

export default function Index({ tasks, status }: Props) {
    const page = usePage();
    const toast = typeof page.flash?.toast === 'string' ? page.flash.toast : null;
    const [editingId, setEditingId] = useState<number | null>(null);

    return (
        <>
            <Head title="Tasks — Laravel for Go" />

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
                                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/tasks"
                                    className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white"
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

                    {toast && (
                        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                            <span className="size-2 rounded-full bg-emerald-500" />
                            {toast}
                        </div>
                    )}

                    <section className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-xs">
                        <h1 className="font-display text-lg font-bold tracking-tight text-zinc-950">New Task</h1>
                        <p className="mt-1 text-sm text-zinc-500">Create a task to track your work.</p>

                        <Form action="/tasks" method="post" resetOnSuccess className="mt-5 flex flex-col gap-4">
                            {({ errors, processing }) => (
                                <>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        <div className="flex flex-col gap-1.5 sm:col-span-2">
                                            <label htmlFor="title" className="text-sm font-medium text-zinc-700">
                                                Title
                                            </label>
                                            <input
                                                id="title"
                                                name="title"
                                                type="text"
                                                required
                                                placeholder="e.g. Ship Tasks CRUD"
                                                className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:outline-none focus:ring-2 ${
                                                    errors.title
                                                        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                                                        : 'border-zinc-200 focus:border-zinc-400 focus:ring-zinc-900/10'
                                                }`}
                                            />
                                            {errors.title && (
                                                <p className="text-xs font-medium text-red-600">{errors.title}</p>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label htmlFor="status" className="text-sm font-medium text-zinc-700">
                                                Status
                                            </label>
                                            <select
                                                id="status"
                                                name="status"
                                                defaultValue="todo"
                                                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 transition focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                                            >
                                                <option value="todo">To do</option>
                                                <option value="in_progress">In progress</option>
                                                <option value="done">Done</option>
                                            </select>
                                            {errors.status && (
                                                <p className="text-xs font-medium text-red-600">{errors.status}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="description" className="text-sm font-medium text-zinc-700">
                                            Description <span className="font-normal text-zinc-400">(optional)</span>
                                        </label>
                                        <textarea
                                            id="description"
                                            name="description"
                                            rows={2}
                                            placeholder="Add details or acceptance criteria..."
                                            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                                        />
                                        {errors.description && (
                                            <p className="text-xs font-medium text-red-600">{errors.description}</p>
                                        )}
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="inline-flex items-center rounded-xl bg-zinc-950 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-zinc-800 disabled:opacity-60"
                                        >
                                            {processing ? 'Creating...' : 'Add Task'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </section>

                    <section className="flex flex-col gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950">
                                Your Tasks{' '}
                                <span className="ml-1 text-sm font-medium text-zinc-400">({tasks.length})</span>
                            </h2>

                            <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1">
                                {FILTERS.map((filter) => {
                                    const active = status === filter.value;
                                    return (
                                        <Link
                                            key={filter.label}
                                            href={filter.href}
                                            preserveScroll
                                            className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                                                active
                                                    ? 'bg-zinc-900 text-white'
                                                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                                            }`}
                                        >
                                            {filter.label}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>

                        {tasks.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/70 p-10 text-center">
                                <p className="text-sm font-medium text-zinc-700">No tasks found</p>
                                <p className="mt-1 text-xs text-zinc-500">
                                    Create your first task above or switch the status filter.
                                </p>
                            </div>
                        ) : (
                            <ul className="flex flex-col gap-3">
                                {tasks.map((task) => {
                                    const meta = STATUS_META[task.status];
                                    const isEditing = editingId === task.id;

                                    return (
                                        <li
                                            key={task.id}
                                            className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs"
                                        >
                                            {isEditing ? (
                                                <Form
                                                    action={`/tasks/${task.id}`}
                                                    method="put"
                                                    onSuccess={() => setEditingId(null)}
                                                    className="flex flex-col gap-3"
                                                >
                                                    {({ errors, processing }) => (
                                                        <>
                                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                                                <div className="flex flex-col gap-1 sm:col-span-2">
                                                                    <input
                                                                        name="title"
                                                                        type="text"
                                                                        required
                                                                        defaultValue={task.title}
                                                                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                                                                    />
                                                                    {errors.title && (
                                                                        <p className="text-xs font-medium text-red-600">
                                                                            {errors.title}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                <select
                                                                    name="status"
                                                                    defaultValue={task.status}
                                                                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                                                                >
                                                                    <option value="todo">To do</option>
                                                                    <option value="in_progress">In progress</option>
                                                                    <option value="done">Done</option>
                                                                </select>
                                                            </div>

                                                            <textarea
                                                                name="description"
                                                                rows={2}
                                                                defaultValue={task.description ?? ''}
                                                                placeholder="Description (optional)"
                                                                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                                                            />

                                                            <div className="flex items-center justify-end gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setEditingId(null)}
                                                                    className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100"
                                                                >
                                                                    Cancel
                                                                </button>
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60"
                                                                >
                                                                    {processing ? 'Saving...' : 'Save changes'}
                                                                </button>
                                                            </div>
                                                        </>
                                                    )}
                                                </Form>
                                            ) : (
                                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                                    <div className="flex flex-col gap-1.5">
                                                        <div className="flex flex-wrap items-center gap-2.5">
                                                            <h3
                                                                className={`text-sm font-semibold ${
                                                                    task.status === 'done'
                                                                        ? 'text-zinc-400 line-through'
                                                                        : 'text-zinc-950'
                                                                }`}
                                                            >
                                                                {task.title}
                                                            </h3>
                                                            <span
                                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
                                                            >
                                                                <span className={`size-1.5 rounded-full ${meta.dot}`} />
                                                                {meta.label}
                                                            </span>
                                                        </div>
                                                        {task.description && (
                                                            <p className="text-sm text-zinc-600">{task.description}</p>
                                                        )}
                                                    </div>

                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingId(task.id)}
                                                            className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100"
                                                        >
                                                            Edit
                                                        </button>

                                                        <Form action={`/tasks/${task.id}`} method="delete">
                                                            {({ processing }) => (
                                                                <button
                                                                    type="submit"
                                                                    disabled={processing}
                                                                    className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                                                                >
                                                                    {processing ? 'Deleting...' : 'Delete'}
                                                                </button>
                                                            )}
                                                        </Form>
                                                    </div>
                                                </div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}
