/*
  Account, then "Verify you're a director". Each step owns its form, validation and mock request; the page owns the
  heading, progress and moving between steps. A step can change the page heading for one of its states through
  onCopy (e.g. "Is this your company?" once the CIN is found).

    AccountStep   work email, then a 6-digit code to it. One screen for sign-in and sign-up: "registered@sample.co"
                  already has an account, so its code signs in and goes straight to the portal.
    CompanyStep   CIN with a 21-character counter and format check, then lookup (loading, registry unreachable with
                  retry, not found), then the company MCA returned, to confirm.
    DirectorStep  the directors filed with MCA; "I'm not on this list" explains who can register.
    CodeStep      six-digit code to the director email filed with MCA (or the phone), resend after 30 s, three resends,
                  wrong-code state.

  Errors show after the first submit, then update as you type.
*/
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowCounterClockwiseIcon, CheckIcon, CircleNotchIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { CIN_PATTERN, DEMO_CIN, FLAKY_CIN, lookupCompany, sendEmailCode, verifyCode, wait, type MockCompany, type MockDirector } from "@/data/mock/registry";
import { DemoHint, Field, INLINE_LINK, Notice, PrimaryButton, QuietButton, TextButton, TextInput } from "./fields";
import { OtpInput } from "./otp-input";
import type { RegState, StepId } from "./flow";

export type StepCopy = { title?: string; sub?: ReactNode | null };
export type ReportCopy = (step: StepId, copy: StepCopy | null) => void;

const EASE = [0.16, 1, 0.3, 1] as const;

/** Placeholder address until support has a real inbox. */
export const SUPPORT_HREF = "mailto:support@datags.example";

/* ---------- account: work email, then a code ---------- */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function AccountStep({
  initial,
  onCopy,
  onDone,
}: {
  initial: RegState["account"];
  onCopy: ReportCopy;
  onDone: (account: { email: string }, existing: boolean) => void;
}) {
  const [email, setEmail] = useState(initial?.email ?? "");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ email: string; existing: boolean } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onCopy(
      "account",
      sent
        ? {
            title: "Check your email",
            sub: (
              <>
                We sent a 6-digit code to <span className="break-words font-medium text-ink">{sent.email}</span>.
              </>
            ),
          }
        : null,
    );
  }, [sent, onCopy]);

  const value = email.trim();
  const error = !tried ? null : !value ? "Enter your work email." : !EMAIL.test(value) ? "Enter an email like you@company.in." : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!EMAIL.test(value)) {
      inputRef.current?.focus();
      return;
    }
    setBusy(true);
    const res = await sendEmailCode(value);
    setBusy(false);
    setSent({ email: value, existing: res.existing });
  };

  if (sent) return <EmailCode to={sent.email} onBack={() => setSent(null)} onDone={() => onDone({ email: sent.email }, sent.existing)} />;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Work email" error={error}>
        {({ id, describedBy, invalid }) => (
          <TextInput
            ref={inputRef}
            id={id}
            type="email"
            inputMode="email"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            autoComplete="email"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.in"
            autoFocus
          />
        )}
      </Field>
      <PrimaryButton type="submit" busy={busy} busyLabel="Sending your code…" className="w-full">
        Send me a code
      </PrimaryButton>
    </form>
  );
}

function EmailCode({ to, onBack, onDone }: { to: string; onBack: () => void; onDone: () => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [left, setLeft] = useState(30);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const check = async (v = code) => {
    if (v.length !== 6 || busy) return;
    setBusy(true);
    setWrong(false);
    const ok = await verifyCode(v);
    setBusy(false);
    if (ok) onDone();
    else {
      setWrong(true);
      setCode("");
    }
  };

  const resend = () => {
    setCode("");
    setWrong(false);
    setLeft(30);
    setStatus(`New code sent to ${to}`);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void check();
      }}
      className="flex flex-col gap-5"
    >
      <div className="flex flex-col gap-2.5">
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            if (v) setWrong(false);
          }}
          onComplete={(v) => void check(v)}
          invalid={wrong}
          disabled={busy}
          describedBy={wrong ? "email-code-error" : "email-code-resend"}
        />
        {wrong ? (
          <p id="email-code-error" role="alert" className="text-[13px] text-neg">
            That code doesn’t match. Check the latest email, or send a new one.
          </p>
        ) : null}
        <p id="email-code-resend" className="text-[13px] tabular-nums text-ink-3">
          {left > 0 ? (
            <>Didn’t get it? Check spam, or resend in 0:{String(left).padStart(2, "0")}.</>
          ) : (
            <>
              Didn’t get it?{" "}
              <button type="button" onClick={resend} className={INLINE_LINK}>
                Send a new code
              </button>
            </>
          )}
        </p>
        <p className="sr-only" aria-live="polite">
          {status}
        </p>
      </div>
      <div className="flex flex-col items-start gap-2">
        <PrimaryButton type="submit" busy={busy} busyLabel="Checking your code…" disabled={code.length !== 6} className="w-full">
          Continue
        </PrimaryButton>
        <TextButton onClick={onBack}>Use a different email</TextButton>
      </div>
      <DemoHint>No backend yet: any 6 digits work, and 000000 shows a wrong code.</DemoHint>
    </form>
  );
}

/* ---------- verify 1 · find your company ---------- */

function cinProblem(cin: string): string | null {
  if (!cin) return "Enter your company’s CIN.";
  if (cin.length !== 21) return `A CIN has 21 characters. This one has ${cin.length}.`;
  if (!CIN_PATTERN.test(cin)) return "That doesn’t look like a CIN. It starts with L or U, like U80100KA2021PTC154319.";
  return null;
}

export function CompanyStep({ initial, onDone, onCopy }: { initial: MockCompany | null; onDone: (c: MockCompany) => void; onCopy: ReportCopy }) {
  const [cin, setCin] = useState(initial?.cin ?? "");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"not-found" | "unreachable" | null>(null);
  const [found, setFound] = useState<MockCompany | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    onCopy("company", found ? { title: "Is this your company?", sub: null } : null);
  }, [found, onCopy]);

  const formatError = tried ? cinProblem(cin) : null;
  const fieldError = formatError ?? (result === "not-found" ? "No company has this CIN on the MCA register. Check it against your Certificate of Incorporation." : null);

  const look = async (e?: FormEvent) => {
    e?.preventDefault();
    setTried(true);
    setResult(null);
    if (cinProblem(cin)) {
      inputRef.current?.focus();
      return;
    }
    const mine = ++request.current;
    setBusy(true);
    const res = await lookupCompany(cin);
    if (mine !== request.current) return; // the CIN changed while we were looking
    setBusy(false);
    if (res.ok) setFound(res.company);
    else setResult(res.reason);
  };

  const edit = (value: string) => {
    request.current++;
    setBusy(false);
    setCin(value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 21));
    setResult(null);
    setFound(null);
  };

  const notMine = () => {
    edit("");
    setTried(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <form noValidate onSubmit={look} className="flex flex-col gap-5">
      <Field
        label="Company CIN"
        error={fieldError}
        aside={found ? null : <span className={cn("text-[12px] tabular-nums", cin.length === 21 ? "text-ink-2" : "text-ink-3")}>{cin.length}/21</span>}
      >
        {({ id, describedBy, invalid }) => (
          <TextInput
            ref={inputRef}
            id={id}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            value={cin}
            onChange={(e) => edit(e.target.value)}
            placeholder="U80100KA2021PTC154319"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            autoFocus
            tone={found ? "ok" : undefined}
            trailing={
              busy ? (
                <CircleNotchIcon className="size-4 animate-spin text-ink-3 motion-reduce:animate-none" aria-hidden />
              ) : found ? (
                <CheckIcon weight="bold" className="size-4 text-pos" aria-label="Found on MCA" />
              ) : null
            }
            className="font-mono text-[13.5px] tracking-[0.03em]"
          />
        )}
      </Field>

      {found ? (
        <motion.div initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: EASE }} className="flex flex-col gap-6">
          <div className="border-t border-line pt-4">
            <p className="text-[12.5px] text-ink-3">We found this company on MCA</p>
            <p className="mt-1.5 text-[17px] font-semibold leading-[1.25] tracking-[-0.005em] text-ink">{found.name}</p>
            <dl className="mt-3.5 grid grid-cols-2 gap-x-6 gap-y-3 text-[13.5px]">
              <div>
                <dt className="text-[12px] text-ink-3">Incorporated</dt>
                <dd className="mt-0.5 tabular-nums text-ink">{found.incorporated}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-3">State</dt>
                <dd className="mt-0.5 text-ink">{found.state}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[12px] text-ink-3">Registered address</dt>
                <dd className="mt-0.5 text-ink">{found.address}</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <PrimaryButton type="button" onClick={() => onDone(found)} autoFocus>
              Yes, this is my company
            </PrimaryButton>
            <TextButton onClick={notMine}>Not my company</TextButton>
          </div>
        </motion.div>
      ) : (
        <>
          {result === "unreachable" ? (
            <Notice
              title="We couldn’t reach the company registry"
              action={
                <QuietButton onClick={() => look()} className="h-9 px-3.5 text-[13px]">
                  <ArrowCounterClockwiseIcon className="size-4" aria-hidden />
                  Try again
                </QuietButton>
              }
            >
              MCA’s service didn’t respond. Your CIN looks right, so try again in a moment.
            </Notice>
          ) : null}
          <div>
            <PrimaryButton type="submit" busy={busy} busyLabel="Looking up your company…">
              Find company
            </PrimaryButton>
          </div>
          <DemoHint>
            No backend yet.{" "}
            <button
              type="button"
              className={INLINE_LINK}
              onClick={() => {
                edit(DEMO_CIN);
                setTried(false);
                // Back to the field, so Enter submits the lookup.
                inputRef.current?.focus();
              }}
            >
              Use the demo CIN
            </button>
            , or try {FLAKY_CIN} to see what happens when MCA doesn’t respond.
          </DemoHint>
        </>
      )}
    </form>
  );
}

/* ---------- verify 2 · pick your name ---------- */

export function DirectorStep({ company, initial, onDone, onBack }: { company: MockCompany; initial: MockDirector | null; onDone: (d: MockDirector) => void; onBack: () => void }) {
  const [choice, setChoice] = useState<string | null>(initial?.id ?? null);
  const [notListed, setNotListed] = useState(false);
  const [busy, setBusy] = useState(false);
  const director = company.directors.find((d) => d.id === choice) ?? null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!director) return;
    setBusy(true);
    await wait(800);
    setBusy(false);
    onDone(director);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-2.5">
        <legend className="sr-only">Directors of {company.name}</legend>
        {company.directors.map((d) => {
          const on = choice === d.id;
          return (
            <label
              key={d.id}
              className={cn(
                "flex cursor-pointer items-center gap-3.5 rounded-[14px] border px-4 py-3 transition-[border-color,background-color,box-shadow] duration-150",
                on ? "border-data bg-data-50 shadow-[0_0_0_3px_var(--color-data-100)]" : "border-line bg-white hover:border-line-2 hover:bg-panel",
              )}
            >
              <input
                type="radio"
                name="director"
                value={d.id}
                checked={on}
                onChange={() => {
                  setChoice(d.id);
                  setNotListed(false);
                }}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "grid size-[18px] shrink-0 place-items-center rounded-full border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-data",
                  on ? "border-data bg-data" : "border-line-2 bg-white",
                )}
              >
                {on ? <span className="size-1.5 rounded-full bg-white" /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium tracking-[0.01em] text-ink">{d.name}</span>
                <span className="mt-0.5 block text-[12px] text-ink-3">
                  DIN ending {d.dinLast4} · Director since {d.since}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>

      {notListed ? (
        <Notice tone="info" title="Only a current director can register this company">
          Ask one of the directors above to sign up. If the list is out of date, the company has to update its director details with MCA first.
        </Notice>
      ) : null}

      <div className="flex flex-col items-start gap-3">
        <div className="flex w-full flex-wrap items-center gap-x-6 gap-y-2">
          <PrimaryButton type="submit" busy={busy} busyLabel="Sending your code…" disabled={!director}>
            Send code to my MCA email
          </PrimaryButton>
          <TextButton
            tone="accent"
            aria-expanded={notListed}
            onClick={() => {
              setNotListed((v) => !v);
              setChoice(null);
            }}
          >
            I’m not on this list
          </TextButton>
        </div>
        <TextButton onClick={onBack}>Change company</TextButton>
      </div>
    </form>
  );
}

/* ---------- verify 3 · enter the code ---------- */

const RESENDS = 3;

export function CodeStep({
  director,
  onDone,
  onWrongCompany,
  onCopy,
}: {
  director: MockDirector;
  onDone: () => void;
  onWrongCompany: () => void;
  onCopy: ReportCopy;
}) {
  const [code, setCode] = useState("");
  const [channel, setChannel] = useState<"email" | "phone">("email");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [left, setLeft] = useState(30);
  const [resends, setResends] = useState(RESENDS);
  const [help, setHelp] = useState(false);
  const [sent, setSent] = useState("");

  useEffect(() => {
    onCopy("code", {
      sub:
        channel === "email" ? (
          <>
            We emailed a 6-digit code to the director email filed with MCA: <span className="font-mono text-[13px] text-ink">{director.email}</span>
          </>
        ) : (
          <>
            We texted a 6-digit code to the mobile number filed with MCA: <span className="whitespace-nowrap tabular-nums text-ink">{director.phone}</span>
          </>
        ),
    });
  }, [channel, director, onCopy]);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const check = async (value = code) => {
    if (value.length !== 6 || busy) return;
    setBusy(true);
    setWrong(false);
    const ok = await verifyCode(value);
    setBusy(false);
    if (ok) onDone();
    else {
      setWrong(true);
      setCode(""); // clear so the next attempt starts in the first box
    }
  };

  const send = (to: "email" | "phone", countsAsResend: boolean) => {
    setChannel(to);
    setCode("");
    setWrong(false);
    setLeft(30);
    setHelp(false);
    if (countsAsResend) setResends((n) => n - 1);
    setSent(to === "email" ? `New code sent to ${director.email}` : `Code sent to ${director.phone}`);
  };

  const other = channel === "email" ? "phone" : "email";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void check();
      }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-3">
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            if (v) setWrong(false);
          }}
          onComplete={(v) => void check(v)}
          invalid={wrong}
          disabled={busy}
          describedBy={wrong ? "otp-error" : "otp-resend"}
        />
        {wrong ? (
          <p id="otp-error" role="alert" className="text-[13px] text-neg">
            That code doesn’t match. Check the latest message, or send a new code.
          </p>
        ) : null}
        <p id="otp-resend" className="flex flex-wrap items-center gap-x-1.5 text-[13px] tabular-nums text-ink-3">
          {resends === 0 ? (
            <>
              No resends left.{" "}
              <a href={SUPPORT_HREF} className={INLINE_LINK}>
                Contact support
              </a>
            </>
          ) : left > 0 ? (
            <>
              Resend in 0:{String(left).padStart(2, "0")} · {resends} {resends === 1 ? "resend" : "resends"} left
            </>
          ) : (
            <>
              <button type="button" onClick={() => send(channel, true)} className={INLINE_LINK}>
                Resend code
              </button>
              · {resends} {resends === 1 ? "resend" : "resends"} left
            </>
          )}
        </p>
        <p className="sr-only" aria-live="polite">
          {sent}
        </p>
      </div>

      {help ? (
        <Notice
          tone="info"
          title={channel === "email" ? "Get the code on your phone instead" : "Get the code by email instead"}
          action={
            <QuietButton onClick={() => send(other, false)} className="h-9 px-3.5 text-[13px]">
              {channel === "email" ? "Text me the code" : "Email me the code"}
            </QuietButton>
          }
        >
          {channel === "email" ? <>We can text it to the mobile number filed with MCA, <span className="whitespace-nowrap">{director.phone}</span>.</> : <>We can email it to the director email filed with MCA, {director.email}.</>} If you
          can reach neither,{" "}
          <a href={SUPPORT_HREF} className={INLINE_LINK}>
            contact support
          </a>
          .
        </Notice>
      ) : null}

      <div className="flex flex-col gap-3">
        <PrimaryButton type="submit" busy={busy} busyLabel="Checking your code…" disabled={code.length !== 6} className="w-full">
          Verify
        </PrimaryButton>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <TextButton tone="accent" aria-expanded={help} onClick={() => setHelp((v) => !v)}>
            {channel === "email" ? "I can’t access this email" : "I can’t access this phone"}
          </TextButton>
          <TextButton onClick={onWrongCompany}>Wrong company?</TextButton>
        </div>
      </div>

      <DemoHint>No backend yet: any 6 digits work, and 000000 shows a wrong code.</DemoHint>
    </form>
  );
}
