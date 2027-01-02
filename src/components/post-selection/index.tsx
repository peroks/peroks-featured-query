/**
 * WordPress dependencies
 */
import { BaseControl, Button, __experimentalVStack as VStack, useBaseControlProps } from '@wordpress/components';
import { useEntityRecords } from '@wordpress/core-data';
import { useRef } from '@wordpress/element';
import { decodeEntities } from '@wordpress/html-entities';
import { __, sprintf } from '@wordpress/i18n';
import { plus } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import type { PostRecord } from '../post-picker/types';
import type { PostSelectionProps } from './types';
import { SortableList } from '../sortable-list';

const EMPTY_IDS: number[] = [];

/**
 * A sortable list of posts, with a button to add more.
 */
export function PostSelection(props: PostSelectionProps) {
	const { label, help, addLabel, postType, value: saved, onChange, onAdd } = props;
	// A hand-written block can have "" for a list.
	const value = saved || EMPTY_IDS;
	const addButton = useRef<HTMLButtonElement>(null);
	const { baseControlProps, controlProps } = useBaseControlProps({ help });

	const { records } = useEntityRecords<PostRecord>(
		'postType',
		postType,
		{ include: value, per_page: -1, context: 'view', _fields: 'id,title' },
		{ enabled: value.length > 0 }
	);

	const items = value.map((id) => {
		const found = records?.find((record) => record.id === id)?.title?.rendered;
		const fallback = sprintf(
			// Translators: %d is the post ID.
			__('Post ID: %d', 'peroks-featured-query'),
			id
		);
		const title = found ? decodeEntities(found) : fallback;
		return { id, title };
	});

	const onListChange = (ids: number[]) => {
		// The focused remove button disappears with its item.
		if (ids.length < value.length) {
			addButton.current?.focus();
		}
		onChange(ids);
	};

	return (
		<BaseControl {...baseControlProps} __nextHasNoMarginBottom>
			<BaseControl.VisualLabel>{label}</BaseControl.VisualLabel>
			<VStack spacing={2} role="group" aria-label={label} aria-describedby={controlProps['aria-describedby']}>
				<SortableList label={label} items={items} onChange={onListChange} />
				<Button ref={addButton} variant="secondary" icon={plus} onClick={onAdd} __next40pxDefaultSize>
					{addLabel}
				</Button>
			</VStack>
		</BaseControl>
	);
}
