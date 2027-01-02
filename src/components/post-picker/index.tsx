/**
 * WordPress dependencies
 */
import {
	Button,
	CheckboxControl,
	__experimentalHStack as HStack,
	Modal,
	SearchControl,
	Spinner,
} from '@wordpress/components';
import { useDebouncedInput } from '@wordpress/compose';
import { useEntityRecords } from '@wordpress/core-data';
import { useState } from '@wordpress/element';
import { decodeEntities } from '@wordpress/html-entities';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { PostPickerProps, PostRecord } from './types';

/**
 * A dialog to search and check posts of one post type.
 */
export function PostPicker(props: PostPickerProps) {
	const { title, postType, value, onApply, onClose } = props;
	const [search, setSearch, debouncedSearch] = useDebouncedInput('');
	const [checked, setChecked] = useState(value);

	// Spaces alone are no search term, and the REST API refuses `relevance` without one.
	const term = debouncedSearch.trim();

	// Best matches first, as only 100 are listed.
	const orderby = term ? 'relevance' : 'date';

	// Not `isResolving`, which is also false before a search has started.
	const { records, hasResolved } = useEntityRecords<PostRecord>('postType', postType, {
		search: term,
		orderby,
		per_page: 100,
		// Published only. From WordPress 7.2 the list stays empty when REST leaves posts out, as it does with other
		// users' scheduled ones.
		status: 'publish',
		context: 'view',
		_fields: 'id,title',
	});

	const getLabel = (record: PostRecord) => {
		const name = decodeEntities(record.title?.rendered ?? '') || __('(no title)', 'peroks-featured-query');

		// The ID tells apart posts with the same title.
		return `${name} (#${record.id})`;
	};

	const toggle = (id: number, isChecked: boolean) => {
		const selected = isChecked ? [...checked, id] : checked.filter((item) => item !== id);
		setChecked(selected);
	};

	const apply = () => {
		onApply(checked);
		onClose();
	};

	return (
		<Modal title={title} onRequestClose={onClose} className="peroks-featured-query-post-picker">
			<SearchControl
				label={__('Search posts', 'peroks-featured-query')}
				value={search}
				onChange={setSearch}
				__nextHasNoMarginBottom
			/>
			<div className="peroks-featured-query-post-picker__results" role="group" aria-label={title}>
				{!hasResolved && <Spinner />}
				{hasResolved && !records?.length && <p>{__('No posts found.', 'peroks-featured-query')}</p>}
				{records?.map((record) => (
					<CheckboxControl
						key={record.id}
						label={getLabel(record)}
						checked={checked.includes(record.id)}
						onChange={(isChecked) => toggle(record.id, isChecked)}
						__nextHasNoMarginBottom
					/>
				))}
			</div>
			<HStack justify="flex-end">
				<Button variant="tertiary" onClick={onClose} __next40pxDefaultSize>
					{__('Cancel', 'peroks-featured-query')}
				</Button>
				<Button variant="primary" onClick={apply} __next40pxDefaultSize>
					{__('Apply', 'peroks-featured-query')}
				</Button>
			</HStack>
		</Modal>
	);
}
