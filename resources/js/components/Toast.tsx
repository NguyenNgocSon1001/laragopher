import { useEffect, useState } from 'react';

interface ToastProps {
    message: string | null;
}

export default function Toast({ message }: ToastProps) {
    const [visible, setVisible] = useState(Boolean(message));

    useEffect(() => {
        if (!message) {
            setVisible(false);
            return;
        }

        setVisible(true);
        const timer = window.setTimeout(() => setVisible(false), 4500);
        return () => window.clearTimeout(timer);
    }, [message]);

    if (!message || !visible) {
        return null;
    }

    return (
        <div
            role="status"
            aria-live="polite"
            className="no-print fixed top-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm animate-toast-in overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#090B12]/95 text-white shadow-2xl shadow-black/25 backdrop-blur-xl"
        >
            <div className="flex items-start gap-3 px-4 py-3.5">
                <div className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.6}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                </div>
                <p className="flex-1 text-sm leading-snug font-medium text-zinc-100">{message}</p>
                <button
                    type="button"
                    onClick={() => setVisible(false)}
                    aria-label="Đóng thông báo"
                    className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                >
                    <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <div className="h-0.5 w-full bg-white/10">
                <div className="h-full origin-left animate-toast-progress bg-gradient-to-r from-emerald-400 to-[#F53003]" />
            </div>
        </div>
    );
}
