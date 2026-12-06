import type { ReactNode } from "react";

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
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px] text-ink-900 tablet:text-sm tablet:py-3"
    />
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
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px] text-ink-900 resize-none"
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
            type="button"
            onClick={() => onChange(o.value)}
            className={`text-[12.5px] font-semibold rounded-full px-3.5 py-2 border ${
              sel ? "bg-primary text-white border-primary" : "bg-white text-ink-700 border-ink-200"
            }`}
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
            type="button"
            onClick={() => onChange(o.value)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left ${
              sel ? "bg-primary-tint border-[1.5px] border-primary" : "bg-white border-[1.5px] border-ink-100"
            }`}
          >
            <div className="flex-1 text-[13.5px] font-semibold text-ink-900">{o.label}</div>
            {sel ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0A6CBF" strokeWidth="2.4">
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
        type="button"
        onClick={onToggle}
        className={`w-full flex items-center gap-2.5 bg-white border rounded-xl px-3 py-2.5 text-left ${
          checked ? "border-primary" : "border-ink-100"
        }`}
      >
        <div
          className={`w-[17px] h-[17px] rounded-[5px] border-[1.5px] flex-shrink-0 flex items-center justify-center ${
            checked ? "bg-primary border-primary" : "bg-white border-ink-200"
          }`}
        >
          {checked && (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          )}
        </div>
        <span className="text-[12.5px] text-ink-900 flex-1">{label}</span>
      </button>
      {checked && note !== undefined && (
        <input
          value={noteValue ?? ""}
          onChange={(e) => onNoteChange?.(e.target.value)}
          placeholder={note}
          className="mt-1.5 w-full box-border border border-ink-200 rounded-[9px] px-2.5 py-2 text-[12.5px] text-ink-900"
        />
      )}
    </div>
  );
}
