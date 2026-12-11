import type { InputFieldProps } from "@/components/ui/InputField";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { IconButton } from "@/components/ui/IconButton";
import { InputField } from "@/components/ui/InputField";

export function PasswordInput({ size = "md", ...props }: InputFieldProps) {
	const [visible, setVisible] = useState(false);

	return (
		<InputField
			{...props}
			rightIcon={
				<IconButton
					className="-my-2.5 -mr-3 text-ink-2"
					icon={visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
					label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
					type="button"
					variant="ghost"
					onClick={() => setVisible((prev) => !prev)}
				/>
			}
			size={size}
			type={visible ? "text" : "password"}
		/>
	);
}
