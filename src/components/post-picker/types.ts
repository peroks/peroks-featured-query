export type PostPickerProps = {
	title: string;
	postType: string;
	value: number[];
	onApply: (value: number[]) => void;
	onClose: () => void;
};

/** What the plugin reads of a post. A post type without titles sends none. */
export type PostRecord = { id: number; title?: { rendered: string } };
