/**
 * WordPress dependencies
 */
import type { BlockEditProps } from '@wordpress/blocks';

// WordPress 7 can also store the terms as `{ include, exclude }`.
export type TaxQuery = Record<string, number[]> | { include?: Record<string, number[]>; exclude?: object };

export type Query = {
	postType: string;
	inherit: boolean;
	exclude?: number[];
	excludeCurrent?: boolean | null;
	featuredPosts?: number[];
	parents?: number[];
	taxQuery?: TaxQuery | null;
};

export type QueryAttributes = {
	query: Query;
	excludeCurrentPost?: boolean;
	currentPostTaxonomies?: string[];
};

export type EditProps = BlockEditProps<QueryAttributes> & { name: string };
export type PanelProps = Pick<EditProps, 'attributes' | 'setAttributes'>;
