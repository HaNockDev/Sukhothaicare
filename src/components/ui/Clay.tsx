import type { ComponentPropsWithRef, CSSProperties, JSX, Ref } from "react";

import { useCallback, useLayoutEffect, useRef } from "react";

import { cx } from "@/utils/cx";
import {
	CLAY_RADII,
	type ClayRadius,
	type Corners,
	getSquircleMode,
	observeSquircle,
} from "@/utils/squircle";

export type ClayLevel = "raised-1" | "raised-2" | "floating" | "well" | "flat";

// Two short unions: prettier 3.8 and 3.10 format a long one differently, and
// this file must stay byte-identical in both apps.
type BlockTag = "div" | "section" | "article" | "header" | "nav" | "aside";
type InlineTag = "span" | "label" | "button" | "a";

export type ClayTag = BlockTag | InlineTag;

export type ClayProps<T extends ClayTag = "div"> = {
	/** Element for the face. Inline tags get an inline slot. */
	as?: T;
	level: ClayLevel;
	radius?: ClayRadius;
	/** Per-corner radii in px, clockwise from the top left. Overrides `radius`. */
	corners?: Corners;
	/** Squish on press: shadow shrinks, face moves 1px down. */
	pressable?: boolean;
	/** Classes for the slot: put layout (width, grid placement, flex) here. */
	slotClassName?: string;
	/** Forces an inline slot (inline-grid) or a block slot (grid). */
	inline?: boolean;
} & Omit<ComponentPropsWithRef<T>, "as">;

const INLINE_TAGS = new Set<ClayTag>(["span", "label", "button", "a"] satisfies InlineTag[]);

function assignRef<E>(ref: Ref<E> | undefined, value: E | null) {
	if (typeof ref === "function") ref(value);
	else if (ref) ref.current = value;
}

/**
 * A clay surface: a squircle face inside a slot. The slot carries layout, the
 * focus ring and, where corner-shape is missing, the outer shadow.
 */
export function Clay<T extends ClayTag = "div">({
	as,
	level,
	radius = "md",
	corners,
	pressable = false,
	slotClassName,
	inline,
	className,
	style,
	ref,
	...rest
}: ClayProps<T>): JSX.Element {
	const Tag = (as ?? "div") as ClayTag;
	const isInline = inline ?? INLINE_TAGS.has(Tag);
	const Slot = isInline ? "span" : "div";
	const r = CLAY_RADII[radius];
	const faceRef = useRef<HTMLElement | null>(null);
	const cornerKey = corners?.join(",") ?? "";

	const setRef = useCallback(
		(el: HTMLElement | null) => {
			faceRef.current = el;
			assignRef(ref as Ref<HTMLElement> | undefined, el);
		},
		[ref]
	);

	useLayoutEffect(() => {
		const el = faceRef.current;

		if (!el) return;

		// The corners array is a new object each render, so the effect keys on its string form.
		const shape = cornerKey ? (cornerKey.split(",").map(Number) as Corners) : r;

		return observeSquircle(el, shape);
	}, [r, cornerKey]);

	const scale = getSquircleMode() === "fallback" ? 0.54 : 1;
	const faceStyle: CSSProperties = corners
		? { ...style, borderRadius: corners.map((c) => `${c * scale}px`).join(" ") }
		: { ...style };
	const FaceTag = Tag as "div";

	return (
		<Slot
			className={cx("sq-slot", isInline && "sq-inline", slotClassName)}
			style={{ "--r": `${r}px` } as CSSProperties}
		>
			<FaceTag
				{...(rest as ComponentPropsWithRef<"div">)}
				ref={setRef}
				className={cx("clay", `clay-${level}`, pressable && "pressable", className)}
				style={faceStyle}
			/>
		</Slot>
	);
}
