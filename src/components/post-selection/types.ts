export type PostSelectionProps = {
	label: string;
	help?: string;
	addLabel: string;
	postType: string;
	value?: number[];
	onChange: (value: number[]) => void;
	/** Opens the post picker. */
	onAdd: () => void;
};
