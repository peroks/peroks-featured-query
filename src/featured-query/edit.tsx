/**
 * External dependencies
 */
import type { ComponentType } from 'react';

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { store as coreDataStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import type { EditProps, PanelProps } from './types';
import { PostPicker } from '../components/post-picker';
import { PostSelection } from '../components/post-selection';
import { TermCheckboxes } from '../components/term-checkboxes';

/**
 * The "Featured Query" panel of the core/query block.
 */
function FeaturedQueryPanel(props: PanelProps) {
	const { attributes, setAttributes } = props;
	const { query, excludeCurrentPost, currentPostTaxonomies = [] } = attributes;
	const { postType = 'post', taxQuery, parents } = query;
	const isTopLevel = parents?.length === 1 && parents[0] === 0;

	// The list the post picker is open for.
	const [picking, setPicking] = useState<'featuredPosts' | 'exclude'>();
	const featuredLabel = __('Featured posts', 'peroks-featured-query');
	const excludedLabel = __('Excluded posts', 'peroks-featured-query');
	const pickerTitle = picking === 'featuredPosts' ? featuredLabel : excludedLabel;

	// A hand-written block can have anything for a list of posts.
	const featuredIds = Array.isArray(query.featuredPosts) ? query.featuredPosts : [];
	const excludedIds = Array.isArray(query.exclude) ? query.exclude : [];
	const pickerValue = picking === 'featuredPosts' ? featuredIds : excludedIds;

	// Core's own setting, from WordPress 7.1, wins when set. Core clears it to null where it doesn't offer it.
	const isExcludingCurrent = Boolean(query.excludeCurrent ?? excludeCurrentPost);
	const isHierarchical = useSelect(
		(select) => {
			const { getPostType } = select(coreDataStore);
			return Boolean(getPostType(postType)?.hierarchical);
		},
		[postType]
	);

	// A taxonomy the list already includes terms from can't be matched too.
	// A hand-written block can have a string for `taxQuery`, or `null` for the terms.
	const isNested = taxQuery && typeof taxQuery === 'object' && ('include' in taxQuery || 'exclude' in taxQuery);
	const included = ((isNested ? taxQuery.include : taxQuery) || {}) as Record<string, number[] | null>;
	const filteredTaxonomies = Object.keys(included).filter((taxonomy) => included[taxonomy]?.length);

	const toggleExcludeCurrent = (value: boolean) => {
		const excludeCurrent = value || null;
		setAttributes({ excludeCurrentPost: value, query: { ...query, excludeCurrent } });
	};

	const toggleTopLevel = (value: boolean) => {
		const topLevel = value ? [0] : [];
		setAttributes({ query: { ...query, parents: topLevel } });
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={__('Featured Query', 'peroks-featured-query')} initialOpen={false}>
					<PostSelection
						label={featuredLabel}
						help={__('Listed first when they match the list’s filters.', 'peroks-featured-query')}
						addLabel={__('Add featured posts', 'peroks-featured-query')}
						postType={postType}
						value={featuredIds}
						onChange={(featuredPosts) => setAttributes({ query: { ...query, featuredPosts } })}
						onAdd={() => setPicking('featuredPosts')}
					/>
					<PostSelection
						label={excludedLabel}
						addLabel={__('Add excluded posts', 'peroks-featured-query')}
						postType={postType}
						value={excludedIds}
						onChange={(exclude) => setAttributes({ query: { ...query, exclude } })}
						onAdd={() => setPicking('exclude')}
					/>
					<ToggleControl
						label={__('Exclude current post', 'peroks-featured-query')}
						checked={isExcludingCurrent}
						onChange={toggleExcludeCurrent}
						__nextHasNoMarginBottom
					/>
					{isHierarchical && (
						<ToggleControl
							label={__('Exclude all child posts', 'peroks-featured-query')}
							checked={isTopLevel}
							onChange={toggleTopLevel}
							__nextHasNoMarginBottom
						/>
					)}
					<TermCheckboxes
						postType={postType}
						exclude={filteredTaxonomies}
						value={currentPostTaxonomies}
						onChange={(value) => setAttributes({ currentPostTaxonomies: value })}
					/>
				</PanelBody>
			</InspectorControls>
			{/* Outside the panel, as the editor closes the sidebar when the window gets narrow. */}
			{picking && (
				<PostPicker
					title={pickerTitle}
					postType={postType}
					value={pickerValue}
					onApply={(value) => setAttributes({ query: { ...query, [picking]: value } })}
					onClose={() => setPicking(undefined)}
				/>
			)}
		</>
	);
}

/**
 * The edit component of the core/query block, with the "Featured Query" panel.
 */
export default function Edit(BlockEdit: ComponentType<EditProps>) {
	return (props: EditProps) => {
		if (props.name === 'core/query' && !props.attributes.query.inherit) {
			return (
				<>
					<BlockEdit {...props} />
					<FeaturedQueryPanel {...props} />
				</>
			);
		}
		return <BlockEdit {...props} />;
	};
}
