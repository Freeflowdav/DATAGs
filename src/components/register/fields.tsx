/*
  Form parts for the registration card, in the portal's light theme (tokens from index.css).

    Field           label above, optional hint, error below with an icon; wires aria-describedby and aria-invalid
    TextInput       44px white input, hairline border, violet focus ring and caret; tone="ok" for a confirmed value
    SelectInput     native select styled like TextInput
    Checkbox        custom box with a real checkbox underneath
    PrimaryButton   the portal's black pill; one per step. Grey when it can't be used yet, keeps its width while busy
    QuietButton     white outline pill for second choices (Choose file, Try again)
    TextButton      a borderless action beside the primary (Not my company, Back, Later); tone="accent" for violet
    Notice          inline message for registry and verification errors or explanations, with an optional action
    LockNote        small lock line for things that can't be changed later
    DemoHint        a dashed, honest note that the data is mocked
*/
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { CaretDownIcon, CheckIcon, InfoIcon, LockSimpleIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-data";

export const INPUT =
  "h-11 w-full rounded-[12px] border border-line-2 bg-white px-3.5 text-[14px] text-ink caret-data outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-ink-3/75 hover:border-ink/25 focus:border-data focus:shadow-[0_0_0_3px_var(--color-data-100)] aria-[invalid=true]:border-neg aria-[invalid=true]:focus:shadow-[0_0_0_3px_rgb(179_38_30/0.12)] disabled:cursor-not-allowed disabled:bg-sunk disabled:text-ink-3";

export function Field({
  label,
  hint,
  error,
  aside,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  /** Shown on the label row, right-aligned (e.g. a counter). */
  aside?: ReactNode;
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {aside}
      </div>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {error ? (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 text-[12.5px] leading-snug text-neg">
          <WarningCircleIcon className="mt-px size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-[12.5px] leading-snug text-ink-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<"input"> & { tone?: "ok"; trailing?: ReactNode }>(function TextInput(
  { className, tone, trailing, ...props },
  ref,
) {
  const input = <input ref={ref} className={cn(INPUT, tone === "ok" && "border-pos/70 hover:border-pos focus:border-pos focus:shadow-[0_0_0_3px_rgb(27_122_60/0.12)]", trailing && "pr-11", className)} {...props} />;
  if (!trailing) return input;
  return (
    <div className="relative">
      {input}
      <span className="pointer-events-none absolute right-3.5 top-1/2 grid -translate-y-1/2 place-items-center">{trailing}</span>
    </div>
  );
});

export const SelectInput = forwardRef<HTMLSelectElement, ComponentPropsWithoutRef<"select">>(function SelectInput({ className, children, ...props }, ref) {
  return (
    <div className={cn("relative", className)}>
      <select ref={ref} className={cn(INPUT, "cursor-pointer appearance-none pr-10 invalid:text-ink-3")} {...props}>
        {children}
      </select>
      <CaretDownIcon className="pointer-events-none absolute right-3.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-3" aria-hidden />
    </div>
  );
});

export function Checkbox({
  checked,
  onChange,
  invalid,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  invalid?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-ink-2">
      <span className="relative grid size-[18px] shrink-0 place-items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={invalid || undefined}
          className="peer size-[18px] cursor-pointer appearance-none rounded-[5px] border border-line-2 bg-white transition-colors hover:border-ink/30 checked:border-data checked:bg-data focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-data aria-[invalid=true]:border-neg"
        />
        <CheckIcon weight="bold" className="pointer-events-none absolute size-3 text-white opacity-0 transition-opacity peer-checked:opacity-100" aria-hidden />
      </span>
      <span>{children}</span>
    </label>
  );
}

export function PrimaryButton({
  busy,
  busyLabel,
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"button"> & { busy?: boolean; busyLabel?: string }) {
  return (
    <button
      {...props}
      aria-busy={busy || undefined}
      disabled={props.disabled || busy}
      className={cn(
        "relative inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#161616] px-6 text-[14px] font-medium text-white shadow-ink transition-[transform,background-color,box-shadow,color] duration-150 ease-out hover:bg-black active:scale-[0.985] @max-sm:w-full",
        FOCUS,
        busy ? "cursor-wait" : "disabled:cursor-not-allowed disabled:bg-ink/[0.07] disabled:text-ink-3 disabled:shadow-none disabled:active:scale-100",
        className,
      )}
    >
      {busy ? <span className="animate-[pulse_1.4s_ease-in-out_infinite] motion-reduce:animate-none">{busyLabel ?? "Working…"}</span> : children}
    </button>
  );
}

export function QuietButton({ className, ...props }: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-line-2 bg-white px-4 text-[13.5px] font-medium text-ink transition-[transform,border-color,background-color] duration-150 hover:border-ink/30 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50",
        FOCUS,
        className,
      )}
    />
  );
}

export function TextButton({ tone, className, ...props }: ComponentPropsWithoutRef<"button"> & { tone?: "accent" }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full text-[13.5px] font-medium transition-colors duration-150",
        tone === "accent" ? "text-data hover:text-data-700" : "text-ink-2 hover:text-ink",
        FOCUS,
        className,
      )}
    />
  );
}

export function Notice({ tone = "error", title, children, action }: { tone?: "error" | "info"; title: string; children?: ReactNode; action?: ReactNode }) {
  const Icon = tone === "error" ? WarningCircleIcon : InfoIcon;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2.5 rounded-[14px] border px-3.5 py-3", tone === "error" ? "border-neg/20 bg-[#fdf2f1]" : "border-data-100 bg-data-50")}
    >
      <Icon className={cn("mt-px size-4 shrink-0", tone === "error" ? "text-neg" : "text-data")} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-ink">{title}</p>
        {children ? <div className="mt-0.5 text-[12.5px] leading-relaxed text-ink-2">{children}</div> : null}
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    </div>
  );
}

export function LockNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-1.5 text-[12.5px] leading-snug text-ink-3">
      <LockSimpleIcon className="mt-px size-3.5 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

/** A small, honest marker that the data is mocked, with a one-click fill. */
export function DemoHint({ children }: { children: ReactNode }) {
  return <p className="rounded-[10px] border border-dashed border-line-2 px-3 py-2 text-[12px] leading-snug text-ink-3">{children}</p>;
}

export const INLINE_LINK = "font-medium text-data underline decoration-data-300 underline-offset-[4px] transition-colors hover:decoration-data";
