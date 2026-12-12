import type { JSX, ReactNode } from "react";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

export interface ConfirmSheetProps {
	open: boolean;
	onClose: () => void;
	title: string;
	message: ReactNode;
	confirmLabel: string;
	cancelLabel?: string;
	tone?: "accent" | "danger";
	onConfirm: () => void | Promise<void>;
	/** Extra fields, such as a reject reason. */
	children?: ReactNode;
}

/**
 * A confirm step. It is a bottom sheet on phones and a centred dialog from
 * 768px. Focus starts on the confirm button, or on cancel when tone is danger,
 * so Enter never deletes by accident. The confirm button shows loading while
 * onConfirm runs and the sheet closes when it succeeds; if it throws, the sheet
 * stays open.
 */
export function ConfirmSheet({
	open,
	onClose,
	title,
	message,
	confirmLabel,
	cancelLabel = "ยกเลิก",
	tone = "accent",
	onConfirm,
	children,
}: ConfirmSheetProps): JSX.Element {
	const [isLoading, setIsLoading] = useState(false);

	const handleConfirm = async () => {
		setIsLoading(true);
		try {
			await onConfirm();
			onClose();
		} catch {
			// The sheet stays open so the caller can retry; the caller reports its own errors.
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Dialog
			footer={
				<div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
					<Button
						data-autofocus={tone === "danger" || undefined}
						disabled={isLoading}
						variant="secondary"
						onClick={onClose}
					>
						{cancelLabel}
					</Button>
					<Button
						data-autofocus={tone !== "danger" || undefined}
						isLoading={isLoading}
						variant={tone === "danger" ? "danger" : "primary"}
						onClick={handleConfirm}
					>
						{confirmLabel}
					</Button>
				</div>
			}
			open={open}
			title={title}
			onClose={() => {
				if (!isLoading) onClose();
			}}
		>
			<div className="text-base leading-relaxed text-ink-2">{message}</div>
			{children && <div className="mt-4">{children}</div>}
		</Dialog>
	);
}
