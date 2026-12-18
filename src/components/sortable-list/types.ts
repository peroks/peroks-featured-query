export type SortableItem = { id: number; title: string };

export type SortableItemProps = {
	item: SortableItem;
	onRemove: () => void;
};

export type SortableListProps = {
	/** The accessible name of the list. */
	label: string;
	items: SortableItem[];
	onChange: (ids: number[]) => void;
};
