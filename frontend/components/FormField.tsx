import type { InputHTMLAttributes } from "react";

export function FormField({
  label,
  hint,
  ...inputProps
}: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">{label}</span>
      <input
        {...inputProps}
        className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-raised)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-faint)] transition focus:border-[var(--color-brass)] focus:outline-none"
      />
      {hint && <span className="mt-1.5 block text-xs text-[var(--color-ink-faint)]">{hint}</span>}
    </label>
  );
}
