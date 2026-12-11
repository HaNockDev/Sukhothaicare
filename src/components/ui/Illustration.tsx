import type { JSX } from "react";

type SceneName = "clipboard" | "house" | "map" | "magnifier";
type StateName = "warning" | "cloud-off" | "lock";

export type IllustrationName = SceneName | StateName;

export interface IllustrationProps {
	name: IllustrationName;
	size?: "sm" | "md" | "lg";
	alt?: string;
}

const sizes = { sm: "size-16", md: "size-24", lg: "size-32" };
const px = { sm: 64, md: 96, lg: 128 };

export function Illustration({ name, size = "md", alt = "" }: IllustrationProps): JSX.Element {
	return (
		<img
			alt={alt}
			aria-hidden={alt === "" ? "true" : undefined}
			className={`${sizes[size]} object-contain`}
			decoding="async"
			height={px[size]}
			loading="lazy"
			src={`/illustrations/${name}.webp`}
			width={px[size]}
		/>
	);
}
