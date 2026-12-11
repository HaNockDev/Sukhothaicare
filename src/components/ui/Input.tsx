import type { InputFieldProps } from "@/components/ui/InputField";
import type { SelectProps } from "@/components/ui/Select";
import type { TextareaProps } from "@/components/ui/Textarea";
import type { MultiselectProps } from "@/components/ui/Multiselect";

import { InputField } from "@/components/ui/InputField";
import { NumberInput } from "@/components/ui/NumberInput";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Select } from "@/components/ui/Select";
import { Multiselect } from "@/components/ui/Multiselect";
import { Textarea } from "@/components/ui/Textarea";

/**
 * Input (smart wrapper) discriminated union props
 */
export type TextInputProps = {
	type: "text" | "email" | "search" | "tel" | "url";
} & InputFieldProps;

export type NumberInputProps = { type: "number" } & InputFieldProps;

export type PasswordInputProps = { type: "password" } & InputFieldProps;

export type SelectInputProps = { type: "select" } & SelectProps;

export type MultiselectInputProps = { type: "multiselect" } & MultiselectProps;

export type TextareaInputProps = { type: "textarea" } & TextareaProps;

export type InputProps =
	| TextInputProps
	| NumberInputProps
	| PasswordInputProps
	| SelectInputProps
	| MultiselectInputProps
	| TextareaInputProps;

export function Input(props: InputProps) {
	switch (props.type) {
		case "text":
		case "email":
		case "search":
		case "tel":
		case "url":
			return <InputField {...props} />;
		case "number":
			return <NumberInput {...props} />;
		case "password":
			return <PasswordInput {...props} />;

		case "select": {
			const { type: _type, searchable = true, ...rest } = props;

			return <Select searchable={searchable} {...rest} />;
		}
		case "multiselect": {
			const { type: _type, ...rest } = props;

			return <Multiselect {...rest} />;
		}
		case "textarea": {
			const { type: _type, ...rest } = props;

			return <Textarea {...rest} />;
		}
	}
}
