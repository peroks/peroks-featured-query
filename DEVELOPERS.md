# Developing with Peroks Featured Query Loop

Developer documentation for [Peroks Featured Query Loop](README.md). Display handpicked posts first in any Query Loop,
and related posts from the current post's terms. The README describes what the plugin does and how to use it in the
WordPress admin.

## Contents

- [How it works](#how-it-works)
- [Hooks](#hooks)
- [Stored settings](#stored-settings)
- [Development](#development)

## How it works

Core builds the query. Core has no setting for featured posts, so the plugin adds them to the query variables and orders
them first. The other posts keep the block's own order: the plugin only puts a `FIELD()` clause in front of it, in
`posts_orderby` at priority 50.

The REST API of public post types takes the same list in a `featuredPosts` parameter, which the editor preview uses:
`/wp/v2/posts?featuredPosts[]=12&featuredPosts[]=7`.

While a single post or page is rendered, the plugin also fills in the block's own settings:

- **Exclude current post** adds the post to core's `query.exclude`.
- **Match current post terms** adds the post's terms to core's `query.taxQuery`.

None of this is saved. Other code sees the filled-in settings in `$block->context['query']`.

Advanced Query Loop replaces core's taxonomy query with its own. The plugin then adds the current post's terms to the
new query again, except in a taxonomy that its filter selects from.

To style the featured posts, use the class `is-featured-post` on their list items, for example
`.wp-block-post.is-featured-post { outline: 3px solid orange; }`.

## Hooks

| Hook                             | What it is                                                                                                                    |
| :------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| `peroks_featured_query/post_id`  | Filter of the current post. Gets the post ID and the `core/query` block. 0 outside single views, and 0 turns the options off  |
| `peroks_featured_query/term_ids` | Filter of the terms to match in one taxonomy. Gets the term IDs, the taxonomy and the post ID. An empty list matches no posts |
| `peroks_featured_query_loaded`   | Action: the plugin has started. Gets the plugin instance                                                                      |

```php
// A nested Query Loop with the class "follow-loop" uses the item of the outer loop.
add_filter( 'peroks_featured_query/post_id', function ( int $post_id, WP_Block $block ): int {
	return str_contains( $block->attributes['className'] ?? '', 'follow-loop' ) ? get_the_ID() : $post_id;
}, 10, 2 );

// Leave the "Uncategorized" category out of the matching.
add_filter( 'peroks_featured_query/term_ids', function ( array $term_ids, string $taxonomy ): array {
	return array_diff( $term_ids, [ (int) get_option( 'default_category' ) ] );
}, 10, 2 );
```

The filters affect the front end only: the editor preview doesn't run them. Featured and excluded posts can be changed
with core's `render_block_context`, in `$context['query']` where it's already set (adding it to other blocks replaces
their query), and the query itself with `query_loop_block_query_vars` after priority 20.

## Stored settings

| Setting                  | Where in `core/query`             |
| :----------------------- | :-------------------------------- |
| Featured posts           | `query.featuredPosts`             |
| Excluded posts           | `query.exclude` (core's own)      |
| Exclude current post     | `excludeCurrentPost` (see below)  |
| Exclude all child posts  | `query.parents` (core's own: `0`) |
| Match current post terms | `currentPostTaxonomies`           |

From WordPress 7.1, "Exclude current post" also sets core's own `query.excludeCurrent`, and core's value wins when set,
so the two toggles show the same. Where core doesn't offer its toggle, as in template parts, it clears that value and
the plugin's own applies.

Core's setting also leaves a post out on archives and search, where no single post is viewed. So while the page renders,
the plugin's own exclusion takes its place. A block where only core's toggle was switched on keeps core's behaviour.

The plugin stores nothing else, so there is nothing to clean up when it is deleted.

## Development

Requirements: Node.js 24 (from 24.15) or 26, npm 11 or 12, PHP 8.2 or newer and Composer.

```sh
composer install
npm ci
npm run build    # Build into build/.
npm run start    # Build again on every change.
npm run lint     # Format and lint JavaScript, TypeScript and CSS.
composer lint    # Format and lint PHP.
npm run package  # Build dist/peroks-featured-query.zip.
composer i18n:pot
```

### Architecture

```
peroks-featured-query.php  Entry point: loads the build, registers the patterns
patterns/                  The two patterns
src/featured-query/        The build entry
    block.php              Fills in core's query, adds the featured posts and loads the editor script
    index.ts, edit.tsx     The panel in the block settings
src/components/            Post selection, post picker, sortable list and term checkboxes
```
