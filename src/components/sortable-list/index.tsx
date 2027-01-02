/**
 * External dependencies
 */
import type { Announcements, DragEndEvent, UniqueIdentifier } from '@dnd-kit/core';
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToFirstScrollableAncestor, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
	arrayMove,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
	verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

/**
 * WordPress dependencies
 */
import { Button, __experimentalHStack as HStack } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { closeSmall, dragHandle } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import type { SortableItemProps, SortableListProps } from './types';

// Items move up and down only, within the scrolling parent.
const MODIFIERS = [restrictToFirstScrollableAncestor, restrictToVerticalAxis];

/**
 * One item. Only the handle with the title starts a drag, not the remove button.
 */
function Item(props: SortableItemProps) {
	const { item, onRemove } = props;
	const { attributes, listeners, setActivatorNodeRef, setNodeRef, transform, transition } = useSortable({
		id: item.id,
		// Translators: what screen readers call an item that can be moved.
		attributes: { roleDescription: __('sortable', 'peroks-featured-query') },
	});

	const removeLabel = sprintf(
		// Translators: %s is the title of the item.
		__('Remove %s', 'peroks-featured-query'),
		item.title
	);

	return (
		<HStack
			as="li"
			ref={setNodeRef}
			className="peroks-featured-query-sortable-list__item"
			spacing={1}
			style={{ transform: CSS.Translate.toString(transform), transition }}
		>
			{/* Core only adds `has-text` itself when the child is a string. */}
			<Button
				ref={setActivatorNodeRef}
				className="has-text"
				icon={dragHandle}
				size="compact"
				{...attributes}
				{...listeners}
			>
				<span className="peroks-featured-query-sortable-list__title">{item.title}</span>
			</Button>
			<Button icon={closeSmall} size="compact" label={removeLabel} onClick={onRemove} />
		</HStack>
	);
}

/**
 * A list sorted by drag and drop, with the mouse or the keyboard.
 */
export function SortableList(props: SortableListProps) {
	const { label, items, onChange } = props;

	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
	);

	if (items.length === 0) {
		return null;
	}

	const ids = items.map((item) => item.id);
	const getTitle = (id: UniqueIdentifier) => items.find((item) => item.id === id)?.title ?? '';
	const getPosition = (id: UniqueIdentifier) => ids.indexOf(Number(id)) + 1;

	// The screen reader texts of dnd-kit are English and name the items by ID.
	const announcements: Announcements = {
		onDragStart: ({ active }) => {
			// Translators: %s is the title of the item.
			const message = __('Picked up %s.', 'peroks-featured-query');
			return sprintf(message, getTitle(active.id));
		},
		onDragOver: ({ active, over }) => {
			if (over) {
				// Translators: 1: the title of the item, 2: its new position.
				const message = __('%1$s moved to position %2$d.', 'peroks-featured-query');
				return sprintf(message, getTitle(active.id), getPosition(over.id));
			}
		},
		onDragEnd: ({ active, over }) => {
			// Translators: 1: the title of the item, 2: its position.
			const message = __('%1$s dropped at position %2$d.', 'peroks-featured-query');
			return sprintf(message, getTitle(active.id), getPosition(over?.id ?? active.id));
		},
		onDragCancel: ({ active }) => {
			// Translators: %s is the title of the item.
			const message = __('Moving %s was cancelled.', 'peroks-featured-query');
			return sprintf(message, getTitle(active.id));
		},
	};

	const onDragEnd = (event: DragEndEvent) => {
		const { active, over } = event;

		if (over && active.id !== over.id) {
			onChange(arrayMove(ids, ids.indexOf(Number(active.id)), ids.indexOf(Number(over.id))));
		}
	};

	const screenReaderInstructions = {
		draggable: __(
			'To move an item, press space, use the arrow keys and press space again. Press escape to cancel.',
			'peroks-featured-query'
		),
	};

	const onRemove = (id: number) => onChange(ids.filter((other) => other !== id));

	return (
		<DndContext
			accessibility={{ announcements, screenReaderInstructions }}
			collisionDetection={closestCenter}
			modifiers={MODIFIERS}
			onDragEnd={onDragEnd}
			sensors={sensors}
		>
			{/* The items, as dnd-kit crashes on a bare `null` ID, which a hand-written block can have. */}
			<SortableContext items={items} strategy={verticalListSortingStrategy}>
				<ul className="peroks-featured-query-sortable-list" aria-label={label}>
					{items.map((item) => (
						<Item key={item.id} item={item} onRemove={() => onRemove(item.id)} />
					))}
				</ul>
			</SortableContext>
		</DndContext>
	);
}
