import { Head, Link } from '@inertiajs/react';

import laravel from '../../images/laravel.svg';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

const ERROR_COPY: Record<number, { title: string; description: string }> = {
    403: {
        title: 'Không có quyền truy cập',
        description: 'Tài khoản của bạn không được phép xem hoặc chỉnh sửa tài nguyên này.',
    },
    404: {
        title: 'Không tìm thấy trang',
        description: 'Đường dẫn bạn truy cập không tồn tại hoặc đã bị xóa khỏi hệ thống.',
    },
    419: {
        title: 'Phiên làm việc đã hết hạn',
        description: 'Trang đã mở quá lâu. Vui lòng tải lại trang và thực hiện lại thao tác.',
    },
    429: {
        title: 'Quá nhiều yêu cầu',
        description: 'Bạn thao tác hơi nhanh. Vui lòng chờ một lát rồi thử lại.',
    },
    500: {
        title: 'Đã xảy ra lỗi hệ thống',
        description: 'Máy chủ gặp sự cố bất ngờ. Chúng tôi đang ghi nhận để xử lý.',
    },
    503: {
        title: 'Hệ thống đang bảo trì',
        description: 'LaraGopher đang được nâng cấp và sẽ hoạt động trở lại trong ít phút.',
    },
};

export default function Error({ error }: Props) {
    const copy = ERROR_COPY[error.status] ?? {
        title: 'Đã có lỗi xảy ra',
        description: error.message || 'Vui lòng thử lại hoặc quay về trang tổng quan.',
    };

    return (
        <>
            <Head title={`${error.status} — ${copy.title} — LaraGopher`} />

            <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#090B12] px-6 py-16 text-white">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F53003]/12 blur-[120px]"
                />

                <div className="relative z-10 flex w-full max-w-md animate-fade-up flex-col items-center text-center">
                    <div className="mb-6 flex size-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-lg shadow-black/40 backdrop-blur-xl">
                        <img src={laravel} alt="LaraGopher" className="h-6 w-auto brightness-0 invert" />
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-full border border-[#F53003]/30 bg-[#F53003]/15 px-3.5 py-1 font-mono text-xs font-bold tracking-wider text-[#ff7354]">
                        MÃ LỖI {error.status}
                    </span>

                    <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white">
                        {copy.title}
                    </h1>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{copy.description}</p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#F53003] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#F53003]/25 transition hover:bg-[#dc2b02] active:scale-[0.98]"
                        >
                            <svg
                                className="size-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                                />
                            </svg>
                            Quay về Tổng quan
                        </Link>

                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/10 active:scale-[0.98]"
                        >
                            Thử tải lại
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
