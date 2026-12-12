import type { JSX, MouseEvent, ReactNode, SyntheticEvent } from "react";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";

import { Clay } from "@/components/ui/Clay";

export interface DialogProps {
	open: boolean;
	onClose: () => void;
	/** The accessible name. */
	title: string;
	description?: string;
	children: ReactNode;
	footer?: ReactNode;
	/** `auto` is a bottom sheet under 768px and centred from 768px. */
	presentation?: "auto" | "sheet" | "center";
}

const WIDE_QUERY = "(min-width: 768px)";

function subscribeWide(notify: () => void): () => void {
	const mq = window.matchMedia(WIDE_QUERY);

	mq.addEventListener("change", notify);

	return () => mq.removeEventListener("change", notify);
}

const getWide = (): boolean => window.matchMedia(WIDE_QUERY).matches;
const getWideServer = (): boolean => false;

/**
 * A modal on the native <dialog>. showModal() makes the page behind inert and
 * keeps focus inside, so there is no manual trap. Escape and a click on the
 * backdrop call onClose; `open` stays the single source of truth. Focus starts
 * on the element marked data-autofocus, else on the first focusable one.
 */
export function Dialog({
	open,
	onClose,
	title,
	description,
	children,
	footer,
	presentation = "auto",
}: DialogProps): JSX.Element {
	const ref = useRef<HTMLDialogElement>(null);
	const titleId = useId();
	const descId = useId();
	const wide = useSyncExternalStore(subscribeWide, getWide, getWideServer);
	const centred = presentation === "center" || (presentation === "auto" && wide);

	useEffect(() => {
		const el = ref.current;

		if (!open || !el) return;

		const previous = document.activeElement as HTMLElement | null;

		if (!el.open) el.showModal();
		el.querySelector<HTMLElement>("[data-autofocus]")?.focus();

		return () => {
			if (el.open) el.close();
			if (previous?.isConnected) previous.focus();
		};
	}, [open]);

	const handleCancel = (e: SyntheticEvent) => {
		e.preventDefault();
		onClose();
	};

	const handleClick = (e: MouseEvent<HTMLDialogElement>) => {
		if (e.target === e.currentTarget) onClose();
	};

	return (
		// The dialog element handles Escape natively; the click only covers the backdrop.
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
		<dialog
			ref={ref}
			aria-describedby={description ? descId : undefined}
			aria-labelledby={titleId}
			className="fg-dialog"
			data-presentation={presentation}
			onCancel={handleCancel}
			onClick={handleClick}
		>
			<Clay
				className="flex max-h-[90dvh] flex-col px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink"
				corners={centred ? [36, 36, 36, 36] : [36, 36, 0, 0]}
				level="floating"
				slotClassName="w-full"
			>
				<span
					aria-hidden="true"
					className="fg-dialog-handle mx-auto mb-3 h-[0.3125rem] w-10 shrink-0 rounded-full bg-well"
				/>
				{open && (
					<>
						<div className="shrink-0 pt-2">
							<h2 className="text-xl leading-snug font-bold" id={titleId}>
								{title}
							</h2>
							{description && (
								<p className="mt-1 text-sm leading-relaxed text-ink-2" id={descId}>
									{description}
								</p>
							)}
						</div>
						{/* p-1 gives a field's focus ring room inside the scroll clip; -mx-1 and -mb-1 cancel it. */}
						<div className="-mx-1 mt-3 -mb-1 min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">
							{children}
						</div>
						{footer && <div className="mt-5 shrink-0">{footer}</div>}
					</>
				)}
			</Clay>
		</dialog>
	);
}
