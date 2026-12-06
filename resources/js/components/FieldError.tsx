interface FieldErrorProps {
    message?: string;
    dark?: boolean;
}

export function FieldError({ message, dark = false }: FieldErrorProps) {
    if (!message) {
        return null;
    }

    return (
        <p
            role="alert"
            className={`flex animate-fade-up items-center gap-1.5 text-xs font-medium ${
                dark ? 'text-rose-400' : 'text-rose-600'
            }`}
        >
            <svg className="size-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                    clipRule="evenodd"
                />
            </svg>
            <span>{message}</span>
        </p>
    );
}

interface FormErrorBannerProps {
    errors: Record<string, string | undefined>;
    dark?: boolean;
}

export function FormErrorBanner({ errors, dark = false }: FormErrorBannerProps) {
    const messages = Object.values(errors).filter((msg): msg is string => Boolean(msg));
    if (messages.length === 0) {
        return null;
    }

    return (
        <div
            role="alert"
            className={`animate-shake rounded-xl border px-4 py-3 text-xs ${
                dark ? 'border-rose-500/30 bg-rose-500/10 text-rose-200' : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
        >
            <div className="flex items-start gap-2.5">
                <svg
                    className={`mt-0.5 size-4 shrink-0 ${dark ? 'text-rose-400' : 'text-rose-600'}`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                >
                    <path
                        fillRule="evenodd"
                        d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                        clipRule="evenodd"
                    />
                </svg>
                <div className="flex flex-col gap-0.5">
                    <p className="font-semibold">
                        {messages.length === 1
                            ? messages[0]
                            : `Vui lòng kiểm tra lại ${messages.length} trường thông tin bên dưới:`}
                    </p>
                    {messages.length > 1 && (
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 opacity-90">
                            {messages.map((msg) => (
                                <li key={msg}>{msg}</li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
