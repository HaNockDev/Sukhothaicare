import type { ConfirmSheetProps } from "@/components/ui/ConfirmSheet";

import { create } from "zustand";

export type ConfirmOptions = Pick<
	ConfirmSheetProps,
	"title" | "message" | "confirmLabel" | "cancelLabel" | "tone"
>;

interface ConfirmRequest extends ConfirmOptions {
	id: number;
	resolve: (confirmed: boolean) => void;
}

export const useConfirmStore = create<{ request: ConfirmRequest | null }>(() => ({
	request: null,
}));

let nextId = 0;

/**
 * Asks in the app's own dialog (see ConfirmHost) instead of window.confirm,
 * which always focuses OK. Escape and a click outside count as cancel.
 */
export function askConfirm(options: ConfirmOptions): Promise<boolean> {
	return new Promise((resolve) => {
		useConfirmStore.getState().request?.resolve(false);
		useConfirmStore.setState({ request: { ...options, id: nextId++, resolve } });
	});
}

/** Answers one request. A late answer to an old request leaves a newer one open. */
export function settleConfirm(request: ConfirmRequest, confirmed: boolean): void {
	if (useConfirmStore.getState().request !== request) return;
	useConfirmStore.setState({ request: null });
	request.resolve(confirmed);
}
