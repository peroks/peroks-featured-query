/**
 * External dependencies
 */
import type { ComponentProps } from 'react';

/**
 * WordPress dependencies
 */
import type { BaseControl } from '@wordpress/components';

export type TermCheckboxesProps = Omit<ComponentProps<typeof BaseControl>, 'children' | 'label' | 'onChange'> & {
	label?: string;
	postType: string;
	/** The taxonomies to offer, all by default. */
	include?: string[];
	exclude?: string[];
	value: string[];
	onChange: (value: string[]) => void;
};
