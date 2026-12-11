import { useRef, useState, type ReactNode } from "react";

export function Section({
  title,
  hint,
  required,
  children,
}: {
  title: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="text-[13px] font-bold text-ink-900 mb-1">
        {title}
        {required && <span className="text-danger"> *</span>}
      </div>
      {hint && <div className="text-[11px] text-ink-400 mb-2">{hint}</div>}
      {children}
    </div>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
  className,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: "text" | "password";
  /** Overrides the default border/radius styling for a one-off screen (e.g. the pill-style Login form) without touching every other TextInput in the app. */
  className?: string;
  /** Read-only display styled like the rest of the form (e.g. phone in the "บัญชีของฉัน" edit screen, which isn't self-editable — see auth routes' PATCH /auth/me comment). */
  disabled?: boolean;
}) {
  return (
    <input
      autoComplete={type === "password" ? "current-password" : undefined}
      className={
        (className ??
          "w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px] text-ink-900 tablet:text-sm tablet:py-3") +
        (disabled ? " bg-ink-50 text-ink-400" : "")
      }
      disabled={disabled}
      placeholder={placeholder}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/**
 * Password field with a show/hide ("eye") toggle — every `type="password"`
 * field in the app (Login, Register, ForgotPassword) should use this
 * instead of a bare TextInput, so people can check what they typed before
 * submitting (phone keyboards autocorrect/autocapitalize in ways that are
 * easy to not notice in a masked field). Accepts the same `className`
 * override as TextInput for one-off styling (e.g. Login's pill fields);
 * the toggle button is absolutely positioned over the input's own right
 * padding, so callers don't need to account for it.
 */
export function PasswordInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);
  const base =
    className ??
    "w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px] text-ink-900 tablet:text-sm tablet:py-3";

  return (
    <div className="relative">
      <input
        autoComplete="current-password"
        className={`${base} pr-11`}
        placeholder={placeholder}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        aria-label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400"
        type="button"
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? (
          <svg fill="none" height="19" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="19">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        ) : (
          <svg fill="none" height="19" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="19">
            <path d="M3 3l18 18" />
            <path d="M10.6 5.2A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a13.8 13.8 0 0 1-3.2 4.1M6.6 6.6C4 8.3 2 12 2 12s3.5 7 10 7a9.9 9.9 0 0 0 4.1-.9" />
            <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
          </svg>
        )}
      </button>
    </div>
  );
}

/**
 * Thai phone number input: strips everything but digits as the user types,
 * caps at 10 digits (or 9 for a 02-xxx-xxxx landline — we don't try to tell
 * those apart), and displays the live "0xx-xxx-xxxx" grouping while storing
 * the raw digits only. Replaces a plain TextInput for every phone field per
 * the "กรอกเฉพาะตัวเลขตาม Format เบอร์โทร" feedback.
 */
export function PhoneInput({
  value,
  onChange,
  placeholder = "08x-xxx-xxxx",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  /** Overrides the default border/radius styling for a one-off screen (e.g. the pill-style Login form) without touching every other PhoneInput in the app. */
  className?: string;
}) {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  const display =
    digits.length > 6
      ? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
      : digits.length > 3
      ? `${digits.slice(0, 3)}-${digits.slice(3)}`
      : digits;

  return (
    <input
      autoComplete="tel"
      className={
        className ??
        "w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px] text-ink-900 tablet:text-sm tablet:py-3"
      }
      inputMode="numeric"
      placeholder={placeholder}
      type="tel"
      value={display}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
    />
  );
}

let autocompleteIdSeq = 0;

/**
 * Free-text input with a suggestion dropdown, backed by the native
 * <datalist> element — gives real autocomplete behavior (type to filter,
 * arrow keys, tap a suggestion) on both mobile and iPad keyboards without a
 * custom popover component. Used for "โรงพยาบาล" (item 7): staff can still
 * type a hospital not in the list, but common ones are one tap away.
 */
export function AutocompleteInput({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  // eslint-disable-next-line react-hooks/refs -- stable per-instance id, ref read once; changing it would change the generated ids
  const listId = useRef(`ac-list-${autocompleteIdSeq++}`).current;

  return (
    <>
      <input
        className="w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px] text-ink-900 tablet:text-sm tablet:py-3"
        list={listId}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <datalist id={listId}>
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
    </>
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      className="w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px] text-ink-900 resize-none"
      placeholder={placeholder}
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** pill chips, single-select (used for access type, insurance type, etc.) */
export function PillGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const sel = o.value === value;

        return (
          <button
            key={o.value}
            className={`text-[12.5px] font-semibold rounded-full px-3.5 py-2 border ${
              sel ? "bg-primary text-white border-primary" : "bg-white text-ink-700 border-ink-200"
            }`}
            type="button"
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** rows with a radio-circle on the right, single-select (surveyor role, house type, go-bag) */
export function RadioCardGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-col gap-2 tablet:grid tablet:grid-cols-2 tablet:gap-3">
      {options.map((o) => {
        const sel = o.value === value;

        return (
          <button
            key={o.value}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left ${
              sel ? "bg-primary-tint border-[1.5px] border-primary" : "bg-white border-[1.5px] border-ink-100"
            }`}
            type="button"
            onClick={() => onChange(o.value)}
          >
            <div className="flex-1 text-[13.5px] font-semibold text-ink-900">{o.label}</div>
            {sel ? (
              <svg fill="none" height="18" stroke="#0A6CBF" strokeWidth="2.4" viewBox="0 0 24 24" width="18">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            ) : (
              <div className="w-[18px] h-[18px] rounded-full border-[1.5px] border-ink-200" />
            )}
          </button>
        );
      })}
    </div>
  );
}

/** a single checkbox row, optionally with a conditional "specify" input underneath */
export function CheckboxRow({
  label,
  checked,
  onToggle,
  note,
  noteValue,
  onNoteChange,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
  note?: string;
  noteValue?: string;
  onNoteChange?: (v: string) => void;
}) {
  return (
    <div>
      <button
        className={`w-full flex items-center gap-2.5 bg-white border rounded-xl px-3 py-2.5 text-left ${
          checked ? "border-primary" : "border-ink-100"
        }`}
        type="button"
        onClick={onToggle}
      >
        <div
          className={`w-[17px] h-[17px] rounded-[5px] border-[1.5px] flex-shrink-0 flex items-center justify-center ${
            checked ? "bg-primary border-primary" : "bg-white border-ink-200"
          }`}
        >
          {checked && (
            <svg fill="none" height="11" stroke="#fff" strokeWidth="3" viewBox="0 0 24 24" width="11">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          )}
        </div>
        <span className="text-[12.5px] text-ink-900 flex-1">{label}</span>
      </button>
      {checked && note !== undefined && (
        <input
          className="mt-1.5 w-full box-border border border-ink-200 rounded-[9px] px-2.5 py-2 text-[12.5px] text-ink-900"
          placeholder={note}
          value={noteValue ?? ""}
          onChange={(e) => onNoteChange?.(e.target.value)}
        />
      )}
    </div>
  );
}

/**
 * Typeahead select: a text input that filters a custom, self-rendered
 * dropdown list as you type, and sets a *code* on selecting a row (not
 * the typed text itself) — for closed datasets with a code/name split
 * (จังหวัด/อำเภอ/ตำบล) where a free-text field like AutocompleteInput
 * above would let someone save a typo or an unmatched code.
 *
 * Why not reuse <select>/<datalist> for this (items 3 & 4): a native
 * <select>'s open dropdown is drawn by the OS, not the page — Tailwind's
 * text-base on the closed trigger (ThaiAddressPicker's old selectClass)
 * never reached the actual option *list*, which some Android browsers
 * still render at a tiny OS-default size regardless of page CSS. This
 * list is a plain <div>, styled the same way as every other list in the
 * app, so its text size is 100% ours to control.
 */
export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  disabledPlaceholder,
}: {
  value: string | null;
  onChange: (code: string | null) => void;
  options: { code: string; name: string }[];
  placeholder?: string;
  disabled?: boolean;
  disabledPlaceholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = options.find((o) => o.code === value) ?? null;

  const filtered =
    query.trim() === ""
      ? options
      : options.filter((o) => o.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="relative">
      <input
        className="w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-base text-ink-900 tablet:py-3 bg-white disabled:bg-ink-50 disabled:text-ink-400"
        disabled={disabled}
        placeholder={disabled ? disabledPlaceholder : placeholder}
        value={open ? query : selected?.name ?? ""}
        onBlur={() => {
          // Delay so a click on an option (onMouseDown below) registers
          // before the list unmounts — a plain onBlur-triggered close
          // would beat the click's onClick handler.
          setTimeout(() => setOpen(false), 120);
        }}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => {
          setQuery("");
          setOpen(true);
        }}
      />
      {open && !disabled && (
        <div className="absolute z-20 left-0 right-0 mt-1 max-h-56 overflow-y-auto bg-white border border-ink-200 rounded-xl shadow-lg py-1">
          {filtered.length === 0 ? (
            <div className="px-3 py-2.5 text-[13px] text-ink-400">ไม่พบรายการที่ตรงกัน</div>
          ) : (
            filtered.map((o) => (
              <button
                key={o.code}
                className={`w-full text-left px-3 py-2.5 text-[13.5px] ${
                  o.code === value ? "bg-primary-tint text-primary font-semibold" : "text-ink-900"
                }`}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(o.code);
                  setQuery("");
                  setOpen(false);
                }}
              >
                {o.name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
