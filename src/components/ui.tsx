import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import { createPortal } from "react-dom";
import { fieldClass, navLinkClass, primaryButtonClass, primaryButtonClassNoMargin, secondaryButtonClass, tinyButtonClass } from "../classNames";
import type { RewriteResponse } from "../types";

export function Toast({ message }: { message: string | null }) {
  return <div className={`copy-toast ${message ? "is-visible" : ""}`} role="status" aria-live="polite">{message}</div>;
}

export function DevMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1rem] border border-[#bad7e4]/70 bg-white/34 p-3 shadow-inner shadow-white/20 backdrop-blur-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748b]">{label}</p>
      <p className="mt-2 text-xl font-semibold text-[#0f172a]">{value}</p>
    </div>
  );
}

export function ResultPreview({ result }: { result: RewriteResponse | null }) {
  if (!result) return null;
  return (
    <div className="mt-5">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-[#64748b]">Preview</p>
      <div className={`${fieldClass} min-h-[132px] whitespace-pre-wrap p-4 text-sm leading-6 text-[#20201f] shadow-none`}>
        <p className="line-clamp-6 whitespace-pre-wrap text-sm leading-6 text-[#20201f]">{result.variants[0]?.text}</p>
      </div>
    </div>
  );
}

export function Panel({ title, eyebrow, actions, children }: { title: string; eyebrow?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="echo-glass-panel min-w-0 rounded-[1.35rem] p-3 sm:p-4">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-[#bad7e4]/55 pb-3 sm:gap-3">
        <h2 className="min-w-0 text-xl font-semibold tracking-[-0.02em]">{title}</h2>
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
          {actions}
          {eyebrow ? <span className="min-w-0 text-xs font-semibold uppercase tracking-[0.18em] text-[#6eafc8]">{eyebrow}</span> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`echo-glass-panel rounded-[1.35rem] p-4 sm:p-5 ${className}`.trim()}>{children}</section>;
}

export function Surface({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[1rem] border border-[#bad7e4]/70 bg-white/30 shadow-inner shadow-white/20 backdrop-blur-xl ${className}`.trim()}>{children}</div>;
}

export function SectionIntro({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return <div className="max-w-3xl"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#6eafc8]">{eyebrow}</p><h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-[#10202c] sm:text-5xl">{title}</h2><p className="mt-4 py-2 text-base leading-7 text-[#5f7280] sm:text-lg sm:leading-8">{body}</p></div>;
}

export function Button({
  children,
  kind = "secondary",
  size = "md",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: "primary" | "primaryNoMargin" | "secondary" | "tiny" | "nav";
  size?: "md" | "full";
}) {
  const baseClass = kind === "primary"
    ? primaryButtonClass
    : kind === "primaryNoMargin"
      ? primaryButtonClassNoMargin
      : kind === "tiny"
        ? tinyButtonClass
        : kind === "nav"
          ? navLinkClass
          : secondaryButtonClass;
  const widthClass = size === "full" ? "w-full" : "";
  return <button className={`${baseClass} ${widthClass} ${className}`.trim()} {...props}>{children}</button>;
}

export function MarketingBlock({ title, items, icon, className = "" }: { title: string; items: string[]; icon?: React.ReactNode; className?: string }) {
  return (
    <Card className={className}>
      <div className="flex items-start gap-3">
        {icon ? <div className="marketing-card-icon shrink-0">{icon}</div> : null}
        <h3 className="pt-1 text-xl font-semibold tracking-[-0.02em]">{title}</h3>
      </div>
      <ul className="mt-4 flex flex-col gap-3 text-[#475569]">
        {items.map((item) => <li className="border-t border-[#bad7e4]/55 pt-3" key={item}>{item}</li>)}
      </ul>
    </Card>
  );
}

export function Field({ label, children, className = "", labelClassName = "" }: { label: React.ReactNode; children: React.ReactNode; className?: string; labelClassName?: string }) {
  return (
    <label className={`flex flex-col gap-2 ${className}`.trim()}>
      <span className={`text-sm font-semibold ${labelClassName}`.trim()}>{label}</span>
      {children}
    </label>
  );
}

export function TextInputField({
  label,
  className = "",
  inputClassName = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: React.ReactNode; className?: string; inputClassName?: string }) {
  return (
    <Field label={label} className={className}>
      <input className={`${fieldClass} ${inputClassName}`.trim()} {...props} />
    </Field>
  );
}

export function TextareaField({
  label,
  className = "",
  textareaClassName = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: React.ReactNode; className?: string; textareaClassName?: string }) {
  return (
    <Field label={label} className={className}>
      <textarea className={`${fieldClass} ${textareaClassName}`.trim()} {...props} />
    </Field>
  );
}

export function Modal({ isOpen, title, onClose, children }: { isOpen: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  const [isRendered, setIsRendered] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsRendered(true);
      setIsClosing(false);
      return;
    }

    if (!isRendered) return;

    setIsClosing(true);
    const timer = window.setTimeout(() => {
      setIsRendered(false);
      setIsClosing(false);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [isOpen, isRendered]);

  useEffect(() => {
    if (!isRendered) return;

    const originalOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isRendered, onClose]);

  if (!isRendered) return null;

  return createPortal((
    <div className={`modal-root ${isClosing ? "is-closing" : "is-open"}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-backdrop" aria-hidden="true" onClick={onClose} />
      <div className="modal-shell">
        <div className="modal-panel">
          <div className="flex items-center justify-between gap-3 border-b border-[#bad7e4]/55 pb-3">
            <h2 className="text-lg font-semibold">{title}</h2>
            <button className="grid size-8 place-items-center rounded-full border border-[#bad7e4]/75 bg-white/34 text-[#475569] backdrop-blur-xl transition hover:border-[#6eafc8] hover:bg-white/58 hover:text-[#173447]" type="button" aria-label="Close" onClick={onClose}>×</button>
          </div>
          <div className="modal-content pt-4">{children}</div>
        </div>
      </div>
    </div>
  ), document.body);
}

export function Stat({ value, label }: { value: string; label: string }) {
  return <div className="border-l border-[#1e3a5f] pl-4"><p className="text-2xl font-semibold tracking-[-0.03em]">{value}</p><p className="text-sm uppercase tracking-[0.16em] text-[#64748b]">{label}</p></div>;
}

export function FeedbackLine({ error }: { error: string | null }) {
  return error ? <p className="mt-4 echo-soft-panel p-3 text-sm text-[#0f172a]">{error}</p> : null;
}

export function formatHistoryDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

export function Select<T extends string>({ label, value, options, onChange, formatOptionLabel }: { label: string; value: T; options: T[]; onChange: (value: T) => void; formatOptionLabel?: (value: T) => string }) {
  const normalizedOptions = useMemo(() => options.map((option) => ({
    value: option,
    label: formatOptionLabel ? formatOptionLabel(option) : option
  })), [formatOptionLabel, options]);

  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-semibold">{label}</span>
      <SelectMenu value={value} options={normalizedOptions} onChange={onChange} />
    </label>
  );
}

export function SelectMenu<T extends string>({
  value,
  options,
  onChange,
  disabled = false,
  className = "",
  buttonClassName = ""
}: {
  value: T;
  options: Array<{ value: T; label: string; helperText?: string }>;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selectedOption = options.find((option) => option.value === value) ?? options[0] ?? null;

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={`relative ${className}`.trim()} ref={rootRef}>
      <button
        className={`${fieldClass} ${buttonClassName} flex items-center justify-between gap-3 pr-3 text-left ${disabled ? "cursor-not-allowed text-[#94a3b8]" : ""}`.trim()}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="min-w-0 truncate">{selectedOption?.label ?? ""}</span>
        <svg aria-hidden="true" className={`size-4 shrink-0 text-[#64748b] transition ${isOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 20 20">
          <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
        </svg>
      </button>
      {isOpen ? (
        <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-64 overflow-auto rounded-[1rem] border border-[#bad7e4]/75 bg-white p-1 shadow-[0_18px_48px_rgba(73,116,136,0.18)]">
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                className={`flex w-full flex-col items-start rounded-[0.8rem] px-3 py-2 text-left text-sm transition ${isSelected ? "bg-[#173447] text-white" : "text-[#0f172a] hover:bg-[#f4fbfd]"}`}
                type="button"
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                <span className="min-w-0 truncate font-medium">{option.label}</span>
                {option.helperText ? (
                  <span className={`mt-0.5 text-xs ${isSelected ? "text-white/78" : "text-[#64748b]"}`}>
                    {option.helperText}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function HamburgerIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}
