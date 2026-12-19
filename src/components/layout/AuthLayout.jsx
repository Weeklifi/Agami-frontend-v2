import { GraduationCap } from "lucide-react";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-page">
      {/* উপরে মৃদু brand glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(130%_120%_at_50%_-25%,#e0e7ff_0%,transparent_70%)]" />

      <div className="relative flex flex-1 flex-col justify-center px-5 py-10">
        <div className="mx-auto w-full max-w-sm">
          {/* Brand */}
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="grad-brand shadow-brand mb-4 grid h-16 w-16 place-items-center rounded-[20px] text-white">
              <GraduationCap className="h-8 w-8" />
            </div>
            <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-ink-900">
              {title}
            </h1>
            {subtitle && <p className="mt-2 text-sm text-ink-500">{subtitle}</p>}
          </div>

          {/* Form — mobile-এ পরিষ্কার, desktop-এ elevated card */}
          <div className="rounded-2xl border border-line-soft bg-surface p-5 shadow-soft sm:p-6">
            {children}
          </div>

          {footer && (
            <div className="mt-6 text-center text-sm text-ink-500">{footer}</div>
          )}
        </div>
      </div>

      <p className="relative pb-7 text-center text-[11px] text-ink-400">
        © Agami — কোচিং ব্যবস্থাপনা, সহজ ভাবে
      </p>
    </div>
  );
}
