import type { SelectHTMLAttributes } from "react";

import { useState, useRef, useEffect, useId, type ReactNode, type KeyboardEvent } from "react";
import { ChevronDown, Check, X } from "lucide-react";

import { Clay } from "@/components/ui/Clay";
import { FieldFrame, FieldWell } from "@/components/ui/Field";
import { describedBy, type FieldSize } from "@/components/ui/fieldUtils";
import { IconButton } from "@/components/ui/IconButton";
import { cx } from "@/utils/cx";
import { filterOptions } from "@/utils/filterOptions";

/**
 * SelectOption - represents an individual option in select/multiselect
 */
export interface SelectOption {
	value: string;
	label: string;
	disabled?: boolean;
}

/**
 * SelectProps extends the standard SelectHTMLAttributes
 */
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
	options: SelectOption[];
	size?: FieldSize;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
	className?: string;
	selectClassName?: string;
	isRequired?: boolean;
	label?: string;
	labelClassName?: string;
	hint?: string;
	error?: string;
	placeholder?: string;
	searchable?: boolean;
	value?: string;
	onValueChange?: (value: string) => void;
}

export function Select({
	className,
	selectClassName,
	leftIcon,
	rightIcon,
	size = "md",
	isRequired = false,
	label,
	labelClassName,
	hint,
	error,
	id,
	options = [],
	placeholder = "เลือกตัวเลือก",
	searchable = false,
	value,
	onValueChange,
	disabled,
	name,
	...rest
}: SelectProps) {
	const autoId = useId();
	const fieldId = id ?? autoId;
	const [isOpen, setIsOpen] = useState(false);
	const [query, setQuery] = useState("");
	const containerRef = useRef<HTMLDivElement>(null);
	const searchRef = useRef<HTMLInputElement>(null);
	const triggerRef = useRef<HTMLDivElement>(null);

	const selected = options.find((o) => o.value === value) ?? null;
	const filtered = filterOptions(options, query);

	// Close dropdown on outside click
	useEffect(() => {
		function handleOutsideClick(e: MouseEvent) {
			if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
				setIsOpen(false);
				setQuery("");
			}
		}
		document.addEventListener("mousedown", handleOutsideClick);

		return () => document.removeEventListener("mousedown", handleOutsideClick);
	}, []);

	// Focus search input when dropdown opens
	useEffect(() => {
		if (isOpen && searchable && searchRef.current) {
			searchRef.current.focus();
		}
	}, [isOpen, searchable]);

	function handleToggle() {
		if (disabled) return;
		setIsOpen((prev) => !prev);
		if (isOpen) setQuery("");
	}

	function handleSelect(optionValue: string) {
		onValueChange?.(optionValue);
		setIsOpen(false);
		setQuery("");
	}

	function handleClear(e: React.MouseEvent) {
		e.stopPropagation();
		onValueChange?.("");
	}

	function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
		if (disabled) return;
		if (e.key === "Escape") {
			setIsOpen(false);
			setQuery("");
		}
		if (e.key === "Enter" || e.key === " ") {
			if (!isOpen) setIsOpen(true);
		}
	}

	return (
		<FieldFrame
			className={className}
			error={error}
			hint={hint}
			id={fieldId}
			label={label}
			labelClassName={labelClassName}
			required={isRequired}
		>
			<div ref={containerRef} className="relative">
				{/* Hidden native select for form compatibility */}
				<select
					aria-hidden="true"
					className="sr-only"
					disabled={disabled}
					id={`${fieldId}-native`}
					name={name}
					tabIndex={-1}
					value={value ?? ""}
					// Empty handler required to satisfy React's controlled-input contract;
					// the custom UI above manages value changes via onValueChange.
					onChange={() => {}}
					{...rest}
				>
					<option value="" />
					{options.map((o) => (
						<option key={o.value} disabled={o.disabled} value={o.value}>
							{o.label}
						</option>
					))}
				</select>

				{/* Custom trigger */}
				<FieldWell
					ref={triggerRef}
					aria-controls={`${fieldId}-listbox`}
					aria-describedby={describedBy(fieldId, hint, error)}
					aria-disabled={disabled || undefined}
					aria-expanded={isOpen}
					aria-haspopup="listbox"
					aria-invalid={error ? true : undefined}
					aria-labelledby={label ? `${fieldId}-label` : undefined}
					aria-required={isRequired || undefined}
					className={cx("cursor-pointer", selectClassName)}
					disabled={disabled}
					error={!!error}
					id={fieldId}
					role="combobox"
					size={size}
					tabIndex={disabled ? -1 : 0}
					onClick={handleToggle}
					onKeyDown={handleKeyDown}
				>
					{leftIcon && (
						<span aria-hidden="true" className="shrink-0 text-ink-3 [&>svg]:size-5">
							{leftIcon}
						</span>
					)}

					<span className="flex-1 truncate text-left">
						{selected ? (
							<span>{selected.label}</span>
						) : (
							<span className="text-ink-3">{placeholder}</span>
						)}
					</span>

					<span className="flex shrink-0 items-center gap-1 text-ink-3">
						{selected && !disabled && (
							<IconButton
								className="-my-2.5 text-ink-2"
								icon={<X className="size-5" />}
								label="ล้างตัวเลือก"
								type="button"
								variant="ghost"
								onClick={handleClear}
								onKeyDown={(e) => e.stopPropagation()}
							/>
						)}
						<ChevronDown
							aria-hidden="true"
							className={cx(
								"size-5 transition-transform duration-200 motion-reduce:transition-none",
								isOpen && "rotate-180"
							)}
						/>
					</span>

					{rightIcon && (
						<span aria-hidden="true" className="shrink-0 text-ink-3 [&>svg]:size-5">
							{rightIcon}
						</span>
					)}
				</FieldWell>

				{/* Dropdown panel */}
				{isOpen && (
					<Clay
						className="overflow-hidden"
						id={`${fieldId}-listbox`}
						level="floating"
						radius="sm"
						role="listbox"
						slotClassName="absolute z-50 mt-2 w-full"
					>
						{searchable && (
							<div className="p-2">
								<FieldWell size="md">
									<input
										ref={searchRef}
										aria-label="ค้นหาตัวเลือก"
										className="min-w-0 flex-1 bg-transparent text-input text-ink outline-none placeholder:text-ink-3"
										placeholder="ค้นหา…"
										type="text"
										value={query}
										onChange={(e) => setQuery(e.target.value)}
										onKeyDown={(e) => {
											if (e.key === "Escape") {
												setIsOpen(false);
												setQuery("");
												triggerRef.current?.focus();
											}
										}}
									/>
								</FieldWell>
							</div>
						)}
						<ul className="flex max-h-60 flex-col gap-1 overflow-y-auto p-2">
							{filtered.length === 0 ? (
								<li className="flex min-h-[var(--tap)] items-center px-3 text-sm text-ink-2">
									ไม่พบตัวเลือก
								</li>
							) : (
								filtered.map((option) => (
									<SelectRow
										key={option.value}
										disabled={option.disabled}
										label={option.label}
										selected={value === option.value}
										onSelect={() => handleSelect(option.value)}
									/>
								))
							)}
						</ul>
					</Clay>
				)}
			</div>
		</FieldFrame>
	);
}

/** One 44px option row. The selected row is a well with a check. */
export function SelectRow({
	label,
	selected,
	disabled,
	onSelect,
}: {
	label: string;
	selected: boolean;
	disabled?: boolean;
	onSelect: () => void;
}) {
	return (
		<li
			aria-disabled={disabled || undefined}
			aria-selected={selected}
			className={cx(
				"flex min-h-[var(--tap)] items-center justify-between gap-2 rounded-clay-xs px-3 py-2 text-base",
				disabled
					? "cursor-not-allowed text-ink-3 opacity-60"
					: "cursor-pointer text-ink hover:bg-surface-hi",
				selected && "bg-well font-semibold text-accent-ink shadow-[var(--in-well)]"
			)}
			role="option"
			tabIndex={disabled ? -1 : 0}
			onClick={() => !disabled && onSelect()}
			onKeyDown={(e) => {
				if ((e.key === "Enter" || e.key === " ") && !disabled) {
					e.preventDefault();
					onSelect();
				}
			}}
		>
			<span>{label}</span>
			{selected && <Check aria-hidden="true" className="size-5 shrink-0" />}
		</li>
	);
}
