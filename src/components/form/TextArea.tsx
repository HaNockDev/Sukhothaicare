export function TextArea({
	value,
	onChange,
	placeholder,
	rows = 3,
}: {
	value: string;
	onChange: (v: string) => void;
	placeholder?: string;
	rows?: number;
}) {
	return (
		<Textarea
			className="w-full"
			placeholder={placeholder}
			rows={rows}
			textareaClassName="resize-none"
			value={value}
			onChange={(e) => onChange(e.target.value)}
		/>
	);
}
import { Textarea } from "@/components/ui/Textarea";
