/**
 * Types for what the plugin uses of `@wordpress/block-editor`, which ships none.
 */

declare module '@wordpress/block-editor' {
	import type { ComponentType, ReactNode } from 'react';
	export const InspectorControls: ComponentType<{ children: ReactNode; group?: string }>;
}
