import { expect, it } from "vitest";

import { askConfirm, settleConfirm, useConfirmStore } from "@/stores/confirm";

const options = { title: "t", message: "m", confirmLabel: "ok" };

it("resolves with the answer and closes", async () => {
	const answer = askConfirm(options);

	settleConfirm(useConfirmStore.getState().request!, true);
	expect(await answer).toBe(true);
	expect(useConfirmStore.getState().request).toBeNull();
});

it("ignores a late answer to an old request while a newer one is open", async () => {
	const first = askConfirm(options);
	const firstRequest = useConfirmStore.getState().request!;

	settleConfirm(firstRequest, true);
	const second = askConfirm(options);
	const secondRequest = useConfirmStore.getState().request!;

	// ConfirmSheet calls onClose after onConfirm, so the first request answers twice.
	settleConfirm(firstRequest, false);
	expect(useConfirmStore.getState().request).toBe(secondRequest);

	settleConfirm(secondRequest, false);
	expect(await first).toBe(true);
	expect(await second).toBe(false);
});
