import { Component, type ErrorInfo, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { Button } from "@/components/ui/Button";

type Props = { children: ReactNode; resetKey: string };
type State = { failed: boolean };

/** Minimal fallback for a screen chunk that failed to load. Phase 3 designs the real page. */
class Boundary extends Component<Props, State> {
	state: State = { failed: false };

	static getDerivedStateFromError(): State {
		return { failed: true };
	}

	componentDidCatch(error: Error, info: ErrorInfo) {
		// eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
		console.error("route failed to render", error, info.componentStack);
	}

	componentDidUpdate(prev: Props) {
		if (this.state.failed && prev.resetKey !== this.props.resetKey) {
			this.setState({ failed: false });
		}
	}

	render() {
		if (!this.state.failed) return this.props.children;

		return (
			<div className="flex h-full flex-col items-center justify-center gap-3 bg-white px-6 text-center">
				<div className="text-[0.9375rem] font-bold text-ink-900">โหลดหน้านี้ไม่สำเร็จ</div>
				<Button type="button" onClick={() => location.reload()}>
					โหลดใหม่
				</Button>
			</div>
		);
	}
}

/** Catches errors from lazy routes; clears itself when the location changes. */
export function RouteErrorBoundary({ children }: { children: ReactNode }) {
	const { key } = useLocation();

	return <Boundary resetKey={key}>{children}</Boundary>;
}
