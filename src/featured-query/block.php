<?php
/**
 * The Featured Query settings of the core/query block.
 *
 * Core builds the query. The current post options only fill in its `exclude` and `taxQuery` while the page renders,
 * and the plugin adds the featured posts, which core has no setting for.
 *
 * @package peroks-featured-query
 */

declare( strict_types = 1 );
namespace Peroks\Featured_Query;

use WP_Block;
use WP_HTML_Tag_Processor;
use WP_Query;
use WP_REST_Request;

defined( 'ABSPATH' ) || exit;

// Register the current post options on the core/query block.
add_filter( 'register_block_type_args', __NAMESPACE__ . '\add_block_attributes', 10, 2 );

// Apply the featured and excluded posts in the editor preview.
add_action( 'rest_api_init', __NAMESPACE__ . '\add_rest_filters' );

// Enqueue the editor panel of the core/query block.
add_action( 'enqueue_block_editor_assets', __NAMESPACE__ . '\enqueue_editor_assets' );

// Turn the current post options into core's query settings.
add_filter( 'render_block_context', __NAMESPACE__ . '\apply_current_post_options', 10, 3 );

// Add the featured and excluded posts to the query and restore the current terms. Runs after Advanced Query Loop.
add_filter( 'query_loop_block_query_vars', __NAMESPACE__ . '\filter_query_vars', 20, 2 );

// Order the featured posts first. Runs late, so other sorting filters don't get in front.
add_filter( 'posts_orderby', __NAMESPACE__ . '\add_featured_orderby', 50, 2 );

// Mark the featured posts of the list with a CSS class, for themes and users to style.
add_filter( 'render_block_core/post-template', __NAMESPACE__ . '\add_featured_post_class', 10, 3 );

/**
 * Adds the current post options to the core/query block type.
 *
 * @param array  $args       The block type arguments.
 * @param string $block_type The block type name.
 */
function add_block_attributes( array $args, string $block_type ): array {
	if ( 'core/query' === $block_type ) {
		$args['attributes']['excludeCurrentPost']    = [
			'type'    => 'boolean',
			'default' => false,
		];
		$args['attributes']['currentPostTaxonomies'] = [
			'type'    => 'array',
			'items'   => [ 'type' => 'string' ],
			'default' => [],
		];
	}

	return $args;
}

/**
 * Adds the REST filters of all post types the Query Loop can list.
 */
function add_rest_filters(): void {
	$rest_types = get_post_types( [ 'show_in_rest' => true ] );
	$post_types = array_filter( $rest_types, 'is_post_type_viewable' );

	foreach ( $post_types as $post_type ) {
		add_filter( "rest_{$post_type}_collection_params", __NAMESPACE__ . '\add_rest_collection_params' );

		// Add the featured and excluded posts to the preview. Runs after Advanced Query Loop.
		add_filter( "rest_{$post_type}_query", __NAMESPACE__ . '\filter_rest_query', 20, 2 );
	}
}

/**
 * Adds the `featuredPosts` collection parameter.
 *
 * @param array $query_params The collection parameters.
 */
function add_rest_collection_params( array $query_params ): array {
	$query_params['featuredPosts'] = [
		'description' => __( 'List these posts first.', 'peroks-featured-query' ),
		'type'        => 'array',
		'items'       => [ 'type' => 'integer' ],
		'default'     => [],
	];

	return $query_params;
}

/**
 * Gets the post IDs in a value.
 *
 * @param mixed $value A list of post IDs, or anything else.
 *
 * @return int[]
 */
function get_ids( mixed $value ): array {
	if ( is_array( $value ) ) {
		$ids = array_filter( array_map( 'absint', $value ) );
		return array_values( $ids );
	}

	return [];
}

/**
 * Adds the excluded posts to the query vars, each one once.
 *
 * Core leaves them out itself, but Advanced Query Loop replaces them with its own.
 *
 * @param array $query_vars The query vars.
 * @param mixed $value      The excluded posts.
 */
function add_excluded_posts( array $query_vars, mixed $value ): array {
	$current  = $query_vars['post__not_in'] ?? [];
	$ids      = get_ids( $value );
	$excluded = array_unique( array_merge( $current, $ids ) );

	// phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_post__not_in -- Excluding posts is the setting.
	$query_vars['post__not_in'] = array_values( $excluded );
	return $query_vars;
}

/**
 * Adds the featured posts to the query vars, for the query to order them first.
 *
 * @param array $query_vars The query vars.
 * @param mixed $value      The featured posts.
 */
function add_featured_posts( array $query_vars, mixed $value ): array {
	$post_ids = get_ids( $value );

	if ( $post_ids ) {
		$query_vars['peroks_featured_posts'] = $post_ids;
		$query_vars['ignore_sticky_posts']   = true;
	}

	return $query_vars;
}

/**
 * Applies the featured and excluded posts to the query of the editor preview.
 *
 * @param array           $query_vars The query vars of the request.
 * @param WP_REST_Request $request    The REST request.
 */
function filter_rest_query( array $query_vars, WP_REST_Request $request ): array {
	$query_vars = add_excluded_posts( $query_vars, $request['exclude'] );
	return add_featured_posts( $query_vars, $request['featuredPosts'] );
}

/**
 * Enqueues the editor script and style.
 */
function enqueue_editor_assets(): void {
	$asset_path = __DIR__ . '/index.asset.php';

	if ( file_exists( $asset_path ) ) {
		$style_url  = plugins_url( 'index.css', __FILE__ );
		$script_url = plugins_url( 'index.js', __FILE__ );
		$handle     = 'peroks-featured-query-editor';
		$asset      = require $asset_path;

		wp_enqueue_style( $handle, $style_url, [ 'wp-components' ], $asset['version'] );
		wp_enqueue_script( $handle, $script_url, $asset['dependencies'], $asset['version'], [ 'strategy' => 'defer' ] );
		wp_set_script_translations( $handle, 'peroks-featured-query' );
	}
}

/**
 * Adds the terms of a post to the `taxQuery` of a query, for core to filter by.
 *
 * Terms the block already includes from a taxonomy win, excluded terms apply too. WordPress 6.8 and 6.9 have the
 * included terms at the top of `taxQuery`, WordPress 7 also has them in `taxQuery.include`.
 *
 * @param array    $query      The `query` attribute of the block.
 * @param string[] $taxonomies The taxonomies to match.
 * @param int      $post_id    The post to match.
 */
function add_current_terms( array $query, array $taxonomies, int $post_id ): array {
	$post_type = $query['postType'] ?? 'post';
	$terms     = [];

	foreach ( $taxonomies as $taxonomy ) {
		// A taxonomy left over from another post type would empty the list.
		if ( is_object_in_taxonomy( $post_type, $taxonomy ) ) {
			$found   = get_the_terms( $post_id, $taxonomy );
			$current = is_array( $found ) ? array_column( $found, 'term_id' ) : [];

			/**
			 * Filters the terms to match in one taxonomy. An empty list matches no posts.
			 *
			 * @param int[]  $term_ids The terms of the current post.
			 * @param string $taxonomy The taxonomy.
			 * @param int    $post_id  The current post.
			 */
			$term_ids = apply_filters( 'peroks_featured_query/term_ids', $current, $taxonomy, $post_id );

			// Core skips an empty list, but not [ 0 ], which matches no posts.
			$terms[ $taxonomy ] = $term_ids ?: [ 0 ];
		}
	}

	// A hand-written block can have anything here, so both this and `include` are cast.
	$tax_query = (array) ( $query['taxQuery'] ?? [] );

	// The later keys win, so the block's own filters replace the post's terms.
	if ( isset( $tax_query['include'] ) || isset( $tax_query['exclude'] ) ) {
		$own_terms            = array_filter( (array) ( $tax_query['include'] ?? [] ) );
		$tax_query['include'] = [ ...$terms, ...$own_terms ];
	} else {
		$own_terms = array_filter( $tax_query );
		$tax_query = [ ...$terms, ...$own_terms ];
	}

	// Advanced Query Loop replaces core's taxonomy query later, and gets the terms that won to add them again.
	$query['currentPostTerms'] = array_diff_key( $terms, $own_terms );
	$query['taxQuery']         = $tax_query;
	return $query;
}

/**
 * Leaves out the current post and matches its terms, in the `query` that the inner blocks of core/query get.
 *
 * Nothing of this is saved. Core passes the changed context on to deeper blocks and builds the query from it in every
 * block that runs it, e.g. the post template, pagination and total. By default only singular views have a current post:
 * the queried post and not get_the_ID(), which is the first post of the main query on archives and search, and the item
 * of an outer loop in a nested Query Loop.
 *
 * @param array         $context      The block context.
 * @param array         $parsed_block The parsed block data.
 * @param WP_Block|null $parent_block The parent block.
 */
function apply_current_post_options( array $context, array $parsed_block, WP_Block|null $parent_block = null ): array {
	if ( 'core/query' === $parent_block?->name ) {
		// Core's own setting, from WordPress 7.1, wins when set.
		$own_exclude = $parent_block->attributes['excludeCurrentPost'];
		$exclude     = $parent_block->attributes['query']['excludeCurrent'] ?? $own_exclude;
		// Core's validation lets any single value through as an array.
		$taxonomies = array_filter( (array) $parent_block->attributes['currentPostTaxonomies'] );

		if ( $exclude || $taxonomies ) {
			// A child such as a Group has no query of its own yet. Core's validation lets "" through as an object.
			$query = (array) ( $context['query'] ?? $parent_block->attributes['query'] );

			// Core doesn't check for a single view, so the plugin's exclusion takes the place of core's.
			if ( $own_exclude ) {
				$query['excludeCurrent'] = false;
			}

			$post_id = is_singular() ? get_queried_object_id() : 0;

			/**
			 * Filters the current post of a Query Loop. 0 turns the current post options off.
			 *
			 * @param int      $post_id      The queried post on singular views, else 0.
			 * @param WP_Block $parent_block The core/query block.
			 */
			$post_id = apply_filters( 'peroks_featured_query/post_id', $post_id, $parent_block );

			if ( $post_id ) {
				if ( $exclude ) {
					$excluded = get_ids( $query['exclude'] ?? [] );
					// phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude -- Excluding the current post is the setting.
					$query['exclude'] = [ ...$excluded, $post_id ];
				}

				$query = add_current_terms( $query, $taxonomies, $post_id );
			}

			$context['query'] = $query;
		}
	}

	return $context;
}

/**
 * Adds the terms of the current post to the filter of Advanced Query Loop, which replaces core's taxonomy query.
 *
 * A post has to match both. A taxonomy that the filter selects from is left out, so the filter wins. Terms that it
 * excludes go together with the terms, and an emptied filter is no filter.
 *
 * @param array $query_vars The query vars.
 * @param array $query      The `query` attribute of the block, with the terms of the current post.
 */
function add_terms_to_aql_tax_query( array $query_vars, array $query ): array {
	$terms = $query['currentPostTerms'] ?? [];

	// Core builds and nests the taxonomy query itself. Only Advanced Query Loop's `tax_query` replaces it.
	// The terms must be an array, as a hand-written block can have anything here.
	if ( $terms && is_array( $terms ) && isset( $query['tax_query'] ) ) {
		$tax_query = $query_vars['tax_query'] ?? [];
		$clauses   = array_filter( $tax_query, 'is_array' );
		$filters   = array_filter( $clauses, fn( $clause ) => 'NOT IN' !== ( $clause['operator'] ?? 'IN' ) );
		$used      = array_column( $filters, 'taxonomy' );
		$unused    = array_diff_key( $terms, array_flip( $used ) );
		$added     = [];

		foreach ( $unused as $taxonomy => $term_ids ) {
			$added[] = [
				'taxonomy'         => $taxonomy,
				'terms'            => $term_ids,
				'include_children' => false,
			];
		}

		if ( $added && $tax_query ) {
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- Filtering by terms is the setting.
			$query_vars['tax_query'] = [
				'relation' => 'AND',
				$tax_query,
				...$added,
			];
		} elseif ( $added ) {
			// phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- Filtering by terms is the setting.
			$query_vars['tax_query'] = $added;
		}
	}

	return $query_vars;
}

/**
 * Applies the featured and excluded posts of a core/query block to its query vars.
 *
 * It also adds the current post's terms again where Advanced Query Loop has replaced core's taxonomy query.
 *
 * @param array    $query_vars The query vars.
 * @param WP_Block $block      The block running the query.
 */
function filter_query_vars( array $query_vars, WP_Block $block ): array {
	// Core's validation lets "" through as an object.
	$query    = (array) ( $block->context['query'] ?? [] );
	$excluded = $query['exclude'] ?? [];
	$featured = $query['featuredPosts'] ?? [];

	$query_vars = add_excluded_posts( $query_vars, $excluded );
	$query_vars = add_featured_posts( $query_vars, $featured );

	return add_terms_to_aql_tax_query( $query_vars, $query );
}

/**
 * Adds the CSS class `is-featured-post` to the list items of the featured posts.
 *
 * @param string   $content  The rendered post template.
 * @param array    $block    The parsed block.
 * @param WP_Block $instance The block instance, with the query of its parent in the context.
 */
function add_featured_post_class( string $content, array $block, WP_Block $instance ): string {
	$query = $instance->context['query'] ?? [];

	// A Default query lists the template's own posts, whatever featured posts the block still holds.
	$featured = empty( $query['inherit'] ) ? get_ids( $query['featuredPosts'] ?? [] ) : [];

	if ( ! $featured ) {
		return $content;
	}

	$tags  = new WP_HTML_Tag_Processor( $content );
	$items = [
		'tag_name'   => 'LI',
		'class_name' => 'wp-block-post',
	];

	// The featured posts come first, so the loop usually ends after the first few items.
	while ( $featured && $tags->next_tag( $items ) ) {
		foreach ( $featured as $key => $post_id ) {
			if ( $tags->has_class( "post-$post_id" ) ) {
				$tags->add_class( 'is-featured-post' );
				unset( $featured[ $key ] );
				break;
			}
		}
	}

	return $tags->get_updated_html();
}

/**
 * Puts the featured posts in front of the query's own order.
 *
 * @param string   $orderby The ORDER BY clause.
 * @param WP_Query $query   The query.
 */
function add_featured_orderby( string $orderby, WP_Query $query ): string {
	global $wpdb;

	// Set by add_featured_posts(), from the block or the REST request.
	$featured = $query->get( 'peroks_featured_posts' );

	// Sanitized for the SQL below: absint() casts every ID, and zeros and repeats are dropped.
	$featured = is_array( $featured ) ? array_map( 'absint', $featured ) : [];
	$featured = array_values( array_unique( array_filter( $featured ) ) );

	if ( $featured ) {
		// FIELD() gives 0 to all other posts, so it is sorted descending, with the IDs reversed.
		$post_ids = join( ', ', array_reverse( $featured ) );

		// The IDs are safe in SQL without $wpdb->prepare(): absint() has cast every one of them above.
		$clauses = array_filter( [ "FIELD( {$wpdb->posts}.ID, {$post_ids} ) DESC", $orderby ] );
		$orderby = join( ', ', $clauses );
	}

	return $orderby;
}
