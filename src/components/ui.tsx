import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type ButtonTone = "primary" | "ghost" | "quiet" | "danger" | "light";

const toneClass: Record<ButtonTone, string> = {
  // Magenta is reserved: it means "do this now".
  primary: "bg-air text-white hover:bg-[#ff5da6] active:bg-[#d8438a]",
  ghost: "bg-transparent text-paper ring-1 ring-inset ring-ink-line hover:bg-ink-raise",
  quiet: "bg-ink-raise text-paper/85 ring-1 ring-inset ring-ink-line hover:text-paper hover:ring-paper/25",
  danger: "bg-transparent text-paper/70 ring-1 ring-inset ring-ink-line hover:text-air hover:ring-air/50",
  light: "bg-ink text-paper hover:bg-[#1d232c]",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-chip px-4 py-2.5 text-[14px] font-semibold " +
  "transition-[background-color,color,box-shadow] duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-45";

/**
 * Note the default `type`. A bare <button> inside a <form> is a submit button,
 * which means a control that only means to change local state can fire the
 * form's action — and if a state update swaps a "next" button for a "submit"
 * one in the same tree position, React can flush that change before the browser
 * picks the default action, submitting on a click that was never meant to.
 * Every button here that should submit passes type="submit" explicitly.
 */
export function Button({
  tone = "primary",
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & { tone?: ButtonTone }) {
  return <button type={type} className={`${base} ${toneClass[tone]} ${className}`} {...props} />;
}

export function ButtonLink({
  tone = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { tone?: ButtonTone }) {
  return <Link className={`${base} ${toneClass[tone]} ${className}`} {...props} />;
}

/** Page shell. Flush-left inside a max width — nothing is centred but the hero. */
export function Shell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1240px] px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function SectionHead({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 border-b border-ink-line pb-3">
      <div>
        <h2 className="display text-[26px] sm:text-[32px]">{title}</h2>
        {sub ? <p className="mt-1.5 max-w-[62ch] text-[14px] text-paper/55">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  required,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="label mb-2 block text-paper/60">
        {label}
        {required ? <span style={{ color: "var(--color-air)" }}> *</span> : null}
      </span>
      {children}
      {hint && !error ? <span className="mt-1.5 block text-[12.5px] text-paper/45">{hint}</span> : null}
      {error ? (
        <span className="mt-1.5 block text-[12.5px]" style={{ color: "var(--color-air)" }}>
          {error}
        </span>
      ) : null}
    </label>
  );
}

const inputBase =
  "w-full rounded-chip bg-ink-raise px-3 py-2.5 text-[15px] text-paper placeholder:text-paper/30 " +
  "ring-1 ring-inset ring-ink-line transition-[box-shadow] duration-150 focus:ring-2 focus:ring-air focus:outline-none";

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${inputBase} ${className}`} {...props} />;
}

export function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return <textarea className={`${inputBase} min-h-[92px] resize-y ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return (
    <select
      className={`${inputBase} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="12" height="8" fill="none"><path d="M1 1.5 6 6.5 11 1.5" stroke="%23E8EAE6" stroke-opacity="0.5" stroke-width="1.6" stroke-linecap="round"/></svg>')] bg-[position:right_12px_center] bg-no-repeat pr-9 ${className}`}
      {...props}
    />
  );
}

/** An inset panel. Elevation is a lighter surface plus a hairline, never a blur. */
export function Panel({
  children,
  className = "",
  accent,
}: {
  children: ReactNode;
  className?: string;
  /** Canopy colour for the left edge bar. */
  accent?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-chip bg-ink-raise ring-1 ring-inset ring-ink-line ${className}`}
      style={accent ? { borderLeft: `3px solid ${accent}` } : undefined}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-chip border border-dashed border-ink-line px-5 py-8">
      <h3 className="display text-[20px]">{title}</h3>
      <p className="mt-2 max-w-[54ch] text-[14px] text-paper/55">{body}</p>
      {action ? <div className="mt-4 flex flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}
