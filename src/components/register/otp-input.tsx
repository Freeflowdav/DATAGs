/*
  Six one-digit boxes for the verification code.
  Typing moves forward, Backspace moves back, ←/→ move, pasting a code fills every box, and the first box
  advertises autocomplete="one-time-code" so phones offer the code from the message. Calls onComplete
  once all six digits are in.
*/
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const LEN = 6;

export function OtpInput({
  value,
  onChange,
  onComplete,
  invalid,
  disabled,
  describedBy,
}: {
  value: string;
  onChange: (v: string) => void;
  onComplete?: (v: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  describedBy?: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: LEN }, (_, i) => value[i] ?? "");

  // Empty code (on arrival, or cleared after a wrong attempt): put the caret in the first box.
  useEffect(() => {
    if (value === "" && !disabled) refs.current[0]?.focus();
  }, [value, disabled]);

  const set = (next: string) => {
    const clean = next.replace(/\D/g, "").slice(0, LEN);
    onChange(clean);
    if (clean.length === LEN) onComplete?.(clean);
    return clean;
  };
  const focus = (i: number) => refs.current[Math.max(0, Math.min(LEN - 1, i))]?.focus();

  return (
    <div role="group" aria-label="6-digit code" aria-describedby={describedBy} className="grid grid-cols-6 gap-2">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          maxLength={LEN}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, "");
            if (!typed) return;
            if (typed.length > 1) {
              const filled = set(value.slice(0, i) + typed);
              focus(filled.length);
              return;
            }
            const next = (value.slice(0, i) + typed + value.slice(i + 1)).slice(0, LEN);
            set(next);
            focus(i + 1);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              if (d) set(value.slice(0, i) + value.slice(i + 1));
              else if (i > 0) {
                set(value.slice(0, i - 1) + value.slice(i));
                focus(i - 1);
              }
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              focus(i - 1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              focus(i + 1);
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            const filled = set(e.clipboardData.getData("text"));
            focus(filled.length);
          }}
          className={cn(
            "h-12 w-full rounded-[12px] border bg-white text-center text-[20px] font-medium tabular-nums text-ink caret-action outline-none transition-[border-color,box-shadow] duration-150 hover:border-ink/25 focus:border-action focus:shadow-[0_0_0_3px_var(--color-action-100)] disabled:bg-sunk disabled:text-ink-3 @sm:h-[52px]",
            invalid ? "border-neg bg-[#fdf2f1]" : d ? "border-ink/25" : "border-line-2",
          )}
        />
      ))}
    </div>
  );
}
