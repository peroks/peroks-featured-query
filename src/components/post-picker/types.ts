export type PostPickerProps = {
	title: string;
	postType: string;
	/** The post statuses to list. */
	status: string;
	value: number[];
	onApply: (value: number[]) => void;
	onClose: () => void;
};

/** What the plugin reads of a post. A post type without titles sends none. */
export type PostRecord = { id: number; date: string; status: string; title?: { rendered: string } };
