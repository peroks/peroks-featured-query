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
import { dateI18n, getDate, getSettings } from '@wordpress/date';
import { useState } from '@wordpress/element';
import { decodeEntities } from '@wordpress/html-entities';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { PostPickerProps, PostRecord } from './types';

/**
 * A dialog to search and check posts of one post type.
 */
export function PostPicker(props: PostPickerProps) {
	const { title, postType, status, value, onApply, onClose } = props;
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
		status,
		context: 'view',
		_fields: 'id,date,status,title',
	});

	const getLabel = (record: PostRecord) => {
		const name = decodeEntities(record.title?.rendered ?? '') || __('(no title)', 'peroks-featured-query');

		if (record.status === 'future') {
			// `getDate()` reads the string in the site's time zone, not the browser's.
			const date = dateI18n(getSettings().formats.date, getDate(record.date), undefined);
			return sprintf(
				// Translators: 1: the post title, 2: the post ID, 3: the date the post is scheduled for.
				__('%1$s (#%2$d, scheduled %3$s)', 'peroks-featured-query'),
				name,
				record.id,
				date
			);
		}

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
		<Modal title={title} onRequestClose={onClose} className="peroks-featured-query-post-picker" size="medium">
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
