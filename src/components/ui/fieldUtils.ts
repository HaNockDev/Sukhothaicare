export type FieldSize = "md" | "lg";

/** Height and padding per field size: md is the 2.75rem tap size, lg is 3.25rem. */
export const fieldSizeStyles: Record<FieldSize, string> = {
	md: "min-h-[var(--tap)] gap-2 px-4 py-2.5",
	lg: "min-h-[3.25rem] gap-2.5 px-4 py-3",
};

/** Ids of the hint and error lines, joined for `aria-describedby`. */
export function describedBy(id: string, hint?: string, error?: string): string | undefined {
	const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean);

	return ids.length > 0 ? ids.join(" ") : undefined;
}
