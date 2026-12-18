/**
 * WordPress dependencies
 */
import { BaseControl, Button, __experimentalVStack as VStack, useBaseControlProps } from '@wordpress/components';
import { store as coreDataStore, useEntityRecords } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useRef, useState } from '@wordpress/element';
import { decodeEntities } from '@wordpress/html-entities';
import { __, sprintf } from '@wordpress/i18n';
import { plus } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import type { PostRecord } from '../post-picker/types';
import type { PostSelectionProps } from './types';
import { PostPicker } from '../post-picker';
import { SortableList } from '../sortable-list';

const EMPTY_IDS: number[] = [];

/**
 * A sortable list of posts, with a button to pick them.
 */
export function PostSelection(props: PostSelectionProps) {
	const { label, help, addLabel, postType, value: saved, onChange } = props;
	// A hand-written block can have "" for a list.
	const value = saved || EMPTY_IDS;
	const [isPicking, setIsPicking] = useState(false);
	const addButton = useRef<HTMLButtonElement>(null);
	const { baseControlProps, controlProps } = useBaseControlProps({ help });

	// Scheduled posts are only listed to users who can create posts of the type, others get an error.
	const { canCreate, isChecked } = useSelect(
		(select) => {
			const { canUser, hasFinishedResolution } = select(coreDataStore);
			const resource = { kind: 'postType', name: postType };
			return {
				canCreate: canUser('create', resource),
				// Also true when the check fails, which leaves `canCreate` unknown.
				isChecked: hasFinishedResolution('canUser', ['create', resource]),
			};
		},
		[postType]
	);
	const status = canCreate ? 'publish,future' : 'publish';

	// The status depends on the answer, so asking before it's in would fetch the posts twice.
	const isReady = value.length > 0 && isChecked;

	const { records } = useEntityRecords<Pick<PostRecord, 'id' | 'title'>>(
		'postType',
		postType,
		{ include: value, per_page: -1, status, context: 'view', _fields: 'id,title' },
		{ enabled: isReady }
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
				<Button
					ref={addButton}
					variant="secondary"
					icon={plus}
					onClick={() => setIsPicking(true)}
					__next40pxDefaultSize
				>
					{addLabel}
				</Button>
			</VStack>
			{isPicking && (
				<PostPicker
					title={label}
					postType={postType}
					status={status}
					value={value}
					onApply={onChange}
					onClose={() => setIsPicking(false)}
				/>
			)}
		</BaseControl>
	);
}
