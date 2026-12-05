import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';

import laravel from '../../../images/laravel.svg';
import loginBg from '../../../images/login-bg.webp';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <>
            <Head title="Sign in — LaraGopher" />

            <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#090B12] px-4 py-12 text-white selection:bg-[#F53003]/30 selection:text-white">
                {/* Full-bleed atmospheric wallpaper */}
                <img
                    src={loginBg}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 size-full object-cover object-center select-none"
                />
                {/* Soft dark vignette for crisp card contrast */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-radial from-transparent via-[#090B12]/35 to-[#090B12]/75"
                />

                <div className="relative z-10 flex w-full max-w-[400px] flex-col items-center">
                    {/* Brand Header */}
                    <div className="mb-7 flex flex-col items-center text-center">
                        <div className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-lg shadow-black/30 backdrop-blur-xl">
                            <img src={laravel} alt="LaraGopher" className="h-5 w-auto brightness-0 invert" />
                        </div>
                        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
                            Sign in to LaraGopher
                        </h1>
                        <p className="mt-1.5 text-sm text-zinc-400">
                            Enter your credentials to continue to your workspace.
                        </p>
                    </div>

                    {/* Frosted Glass Auth Card */}
                    <div className="w-full rounded-2xl border border-white/12 bg-zinc-950/60 p-7 shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-8">
                        <Form action="/login" method="post" className="flex flex-col gap-5">
                            {({ errors, processing }) => (
                                <>
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="username" className="text-sm font-medium text-zinc-200">
                                            Username
                                        </label>
                                        <div className="relative">
                                            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-zinc-400">
                                                <svg
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                    className="size-4"
                                                    aria-hidden="true"
                                                >
                                                    <path d="M10 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3.465 14.493a1.23 1.23 0 0 0 .41 1.412A9.957 9.957 0 0 0 10 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 0 0-13.074.003Z" />
                                                </svg>
                                            </span>
                                            <input
                                                id="username"
                                                name="username"
                                                type="text"
                                                autoComplete="username"
                                                autoFocus
                                                required
                                                placeholder="Enter your username"
                                                className={`w-full rounded-xl border bg-white/[0.06] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-zinc-500 transition focus:bg-white/[0.09] focus:outline-none focus:ring-4 ${
                                                    errors.username
                                                        ? 'border-red-400/80 focus:border-red-400 focus:ring-red-500/20'
                                                        : 'border-white/12 focus:border-[#F53003]/70 focus:ring-[#F53003]/15'
                                                }`}
                                            />
                                        </div>
                                        {errors.username && (
                                            <p className="text-xs font-medium text-red-400">{errors.username}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="password" className="text-sm font-medium text-zinc-200">
                                            Password
                                        </label>
                                        <div className="relative">
                                            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-zinc-400">
                                                <svg
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                    className="size-4"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            </span>
                                            <input
                                                id="password"
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="current-password"
                                                required
                                                placeholder="••••••••"
                                                className={`w-full rounded-xl border bg-white/[0.06] py-2.5 pr-11 pl-10 text-sm text-white placeholder:text-zinc-500 transition focus:bg-white/[0.09] focus:outline-none focus:ring-4 ${
                                                    errors.password
                                                        ? 'border-red-400/80 focus:border-red-400 focus:ring-red-500/20'
                                                        : 'border-white/12 focus:border-[#F53003]/70 focus:ring-[#F53003]/15'
                                                }`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                                className="absolute inset-y-0 right-2.5 my-auto flex size-7 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
                                            >
                                                {showPassword ? (
                                                    <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M3.28 2.22a.75.75 0 0 0-1.06 1.06l14.5 14.5a.75.75 0 1 0 1.06-1.06l-1.745-1.745a10.029 10.029 0 0 0 3.3-4.38 1.651 1.651 0 0 0 0-1.185A10.004 10.004 0 0 0 9.999 3a9.956 9.956 0 0 0-4.744 1.194L3.28 2.22ZM7.752 6.69l1.092 1.092a2.5 2.5 0 0 1 3.374 3.373l1.091 1.092a4 4 0 0 0-5.557-5.557Z"
                                                            clipRule="evenodd"
                                                        />
                                                        <path d="m10.748 13.93 2.523 2.523a9.987 9.987 0 0 1-3.27.547c-4.258 0-7.894-2.66-9.337-6.41a1.651 1.651 0 0 1 0-1.186A10.007 10.007 0 0 1 2.839 6.02L6.07 9.252a4 4 0 0 0 4.678 4.678Z" />
                                                    </svg>
                                                ) : (
                                                    <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
                                                        <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p className="text-xs font-medium text-red-400">{errors.password}</p>
                                        )}
                                    </div>

                                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-300 select-none">
                                        <input
                                            type="checkbox"
                                            name="remember"
                                            value="true"
                                            className="size-4 rounded border-white/20 bg-white/10 accent-[#F53003]"
                                        />
                                        <span>Keep me signed in</span>
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-zinc-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? (
                                            <>
                                                <svg
                                                    className="size-4 animate-spin"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    aria-hidden="true"
                                                >
                                                    <circle
                                                        className="opacity-25"
                                                        cx="12"
                                                        cy="12"
                                                        r="10"
                                                        stroke="currentColor"
                                                        strokeWidth="4"
                                                    />
                                                    <path
                                                        className="opacity-75"
                                                        fill="currentColor"
                                                        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z"
                                                    />
                                                </svg>
                                                <span>Signing in...</span>
                                            </>
                                        ) : (
                                            <span>Sign in</span>
                                        )}
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>

                    <p className="mt-6 text-center text-xs text-zinc-500">
                        Protected by session authentication &amp; rate limiting.
                    </p>
                </div>
            </div>
        </>
    );
}
