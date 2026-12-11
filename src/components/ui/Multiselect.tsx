import type { SelectOption } from "@/components/ui/Select";

import { useState, useRef, useEffect, useId, type ReactNode, type KeyboardEvent } from "react";
import { ChevronDown, X } from "lucide-react";

import { Clay } from "@/components/ui/Clay";
import { FieldFrame, FieldWell } from "@/components/ui/Field";
import { describedBy, type FieldSize } from "@/components/ui/fieldUtils";
import { IconButton } from "@/components/ui/IconButton";
import { SelectRow } from "@/components/ui/Select";
import { cx } from "@/utils/cx";
import { filterOptions } from "@/utils/filterOptions";

/**
 * MultiselectProps for multiselect input component
 */
export interface MultiselectProps {
	options: SelectOption[];
	value?: string[];
	onValueChange?: (values: string[]) => void;
	size?: FieldSize;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
	className?: string;
	inputClassName?: string;
	isRequired?: boolean;
	label?: string;
	labelClassName?: string;
	hint?: string;
	error?: string;
	placeholder?: string;
	searchable?: boolean;
	disabled?: boolean;
	name?: string;
	id?: string;
}

export function Multiselect({
	options = [],
	value = [],
	onValueChange,
	size = "md",
	leftIcon,
	rightIcon,
	className,
	inputClassName,
	isRequired = false,
	label,
	labelClassName,
	hint,
	error,
	placeholder = "เลือกตัวเลือก",
	searchable = true,
	disabled = false,
	name,
	id,
}: MultiselectProps) {
	const autoId = useId();
	const fieldId = id ?? autoId;
	const [isOpen, setIsOpen] = useState(false);
	const [query, setQuery] = useState("");
	const containerRef = useRef<HTMLDivElement>(null);
	const searchRef = useRef<HTMLInputElement>(null);
	const triggerRef = useRef<HTMLDivElement>(null);

	const selectedOptions = options.filter((o) => value.includes(o.value));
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
		if (!onValueChange) return;
		if (value.includes(optionValue)) {
			onValueChange(value.filter((v) => v !== optionValue));
		} else {
			onValueChange([...value, optionValue]);
		}
	}

	function handleRemoveTag(optionValue: string, e: React.MouseEvent) {
		e.stopPropagation();
		if (!onValueChange) return;
		onValueChange(value.filter((v) => v !== optionValue));
	}

	function handleClearAll(e: React.MouseEvent) {
		e.stopPropagation();
		onValueChange?.([]);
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
				{/* Hidden native selects for form compatibility */}
				{name &&
					selectedOptions.map((o: SelectOption) => (
						<input key={o.value} name={name} type="hidden" value={o.value} />
					))}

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
					className={cx("cursor-pointer", inputClassName)}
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

					<div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
						{selectedOptions.length === 0 ? (
							<span className="text-ink-3">{placeholder}</span>
						) : (
							selectedOptions.map((option: SelectOption) => (
								<span
									key={option.value}
									className="inline-flex items-center gap-1 rounded-clay-xs bg-accent-tint py-0.5 pl-2.5 text-sm font-medium text-accent-ink"
								>
									{option.label}
									{!disabled && (
										<button
											aria-label={`ลบ ${option.label}`}
											className="-my-2.5 -mr-2 -ml-1 inline-grid min-h-[var(--tap)] min-w-[var(--tap)] cursor-pointer place-items-center rounded-clay-xs hover:bg-surface-hi/60"
											type="button"
											onClick={(e) => handleRemoveTag(option.value, e)}
											onKeyDown={(e) => e.stopPropagation()}
										>
											<X aria-hidden="true" className="size-4" />
										</button>
									)}
								</span>
							))
						)}
					</div>

					<span className="flex shrink-0 items-center gap-1 text-ink-3">
						{selectedOptions.length > 0 && !disabled && (
							<IconButton
								className="-my-2.5 text-ink-2"
								icon={<X className="size-5" />}
								label="ล้างทั้งหมด"
								type="button"
								variant="ghost"
								onClick={handleClearAll}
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
						aria-multiselectable="true"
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
								filtered.map((option: SelectOption) => (
									<SelectRow
										key={option.value}
										disabled={option.disabled}
										label={option.label}
										selected={value.includes(option.value)}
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
