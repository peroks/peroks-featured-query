/**
 * WordPress dependencies
 */
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';

/**
 * Internal dependencies
 */
import edit from './edit';
import './index.css';

// Adds the "Featured Query" panel to the core/query block.
addFilter(
	'editor.BlockEdit',
	'peroks-featured-query/panel',
	createHigherOrderComponent(edit, 'peroks-featured-query/panel')
);
