/**
 * WordPress dependencies
 */
import {
	BaseControl,
	CheckboxControl,
	__experimentalVStack as VStack,
	useBaseControlProps,
} from '@wordpress/components';
import { store as coreDataStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { TermCheckboxesProps } from './types';

/**
 * Checkboxes for the taxonomies of a post type, to match the terms of the current post.
 */
export function TermCheckboxes(props: TermCheckboxesProps) {
	const {
		label = __('Match current post terms', 'peroks-featured-query'),
		help = __('Only posts sharing a term in every checked taxonomy.', 'peroks-featured-query'),
		postType,
		include,
		exclude = [],
		value,
		onChange,
		...rest
	} = props;

	const { baseControlProps, controlProps } = useBaseControlProps({ ...rest, help });

	const taxonomies = useSelect(
		(select) => {
			const { getPostType, getTaxonomies } = select(coreDataStore);
			// Core refuses the request for a post type without taxonomies.
			const hasTaxonomies = getPostType(postType)?.taxonomies.length;
			// Core's own selector and query, so the list is only requested once.
			return hasTaxonomies ? getTaxonomies({ type: postType, per_page: -1 }) : null;
		},
		[postType]
	);

	// Core ignores private taxonomies.
	const options = (taxonomies || []).filter(({ slug, visibility }) => {
		return visibility.publicly_queryable && (!include || include.includes(slug)) && !exclude.includes(slug);
	});

	if (options.length === 0) {
		return null;
	}

	const toggle = (slug: string, isChecked: boolean) => {
		const selected = isChecked ? [...value, slug] : value.filter((item) => item !== slug);
		onChange(selected);
	};

	return (
		<BaseControl {...baseControlProps} __nextHasNoMarginBottom>
			<BaseControl.VisualLabel>{label}</BaseControl.VisualLabel>
			<VStack
				className="peroks-featured-query-term-checkboxes"
				spacing={3}
				role="group"
				aria-label={label}
				aria-describedby={controlProps['aria-describedby']}
			>
				{options.map(({ slug, name }) => (
					<CheckboxControl
						key={slug}
						label={name}
						checked={value.includes(slug)}
						onChange={(isChecked) => toggle(slug, isChecked)}
						__nextHasNoMarginBottom
					/>
				))}
			</VStack>
		</BaseControl>
	);
}
