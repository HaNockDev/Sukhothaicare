/**
 * Shared house icon for anything that represents a *household* (item 4 —
 * the home list, the approve queue, and the approve-detail header all
 * show a household as their primary unit now, not a person, so each gets
 * a house glyph instead of just a colored risk dot).
 */
export function HouseIcon({ className }: { className?: string }) {
	return (
		<svg
			className={className}
			fill="none"
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth="2.2"
			viewBox="0 0 24 24"
		>
			<path d="M3 11.5L12 4l9 7.5" />
			<path d="M5.5 10v8.5a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V10" />
			<path d="M9.5 19.5V14a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5.5" />
		</svg>
	);
}
