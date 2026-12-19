# Peroks Featured Query Loop

[![WordPress 6.8+](https://img.shields.io/badge/WordPress-6.8%2B-21759b.svg)](https://wordpress.org/)
[![PHP 8.2+](https://img.shields.io/badge/PHP-8.2%2B-777bb4.svg)](https://www.php.net/)

Display handpicked posts first in any Query Loop, and related posts from the current post's terms. See
[CHANGELOG.md](CHANGELOG.md) for release history.

## Contents

- [Getting started](#getting-started)
- [Why Peroks Featured Query Loop](#why-peroks-featured-query-loop)
- [Options](#options)
- [How it works](#how-it-works)
- [Patterns](#patterns)
- [Compatibility](#compatibility)
- [Hooks](#hooks)
- [Known limits](#known-limits)
- [Stored settings](#stored-settings)
- [Build](#build)
- [Architecture](#architecture)

## Getting started

Add a **Query Loop** block, or select one you already have, set its query type to **Custom** and open **Featured Query**
in the block settings. Or insert one of the [patterns](#patterns).

![The front end: the featured post comes first, although it is the oldest. The other posts follow by date, newest first. The star and the outline are the site's own CSS for the is-featured-post class.](.wordpress-org/screenshot-01.png)

## Why Peroks Featured Query Loop

Display handpicked posts first, and show related posts matching the category or tags of the current post.

- **Handpicked featured posts:** Display the most important posts first, in the order you choose, on your front page, on
  an archive or under an article. Other posts keep appearing after them.
- **Style the featured posts:** Each featured post in the list gets the CSS class `is-featured-post`, for your theme or
  Additional CSS to style. The plugin adds no styles of its own.
- **Related posts:** Add them to a single template once. Each post then shows others that share its category, tag or
  custom taxonomy term, and matching posts join as you publish them. Optionally show handpicked posts first.
- **Leave posts out:** Automatically exclude the current post, or handpick posts to leave out.
- **Any post type:** Use it with posts, pages or custom post types.
- **Built on Query Loop:** It is the WordPress Query Loop you know, with just a few extra options and no frontend
  scripts or styles.
- **No lock-in:** If you deactivate the plugin, your lists still work as ordinary Query Loops.
- **Tested with Advanced Query Loop:** Use both on the same block.

## Options

Featured and related posts are built with WordPress's own **Query Loop** block, so they look the way you design them and
follow your theme. The plugin adds a **Featured Query** panel to the block's settings:

| Option                   | Effect                                                                                                                                                          |
| :----------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Featured posts           | Posts you choose yourself, listed first, in the order you set. Only the order changes: the list's filters apply.                                                |
| Excluded posts           | Posts left out of the list.                                                                                                                                     |
| Exclude current post     | The post being viewed is left out of the list.                                                                                                                  |
| Exclude all child posts  | Child posts are left out of the list, for hierarchical post types.                                                                                              |
| Match current post terms | Only posts sharing a term with the post being viewed, such as a category or a tag. With several taxonomies checked, a post has to share a term in each of them. |

The options work for any post type, on any Query Loop block with the **Custom** query type, in posts, pages, templates
and template parts. Each one is off until you set it, and page numbers, result counts and the "no results" text follow
the same list.

- To list only posts you choose, feature them and set **Items per page** to their number.
- To style the featured posts, use the class `is-featured-post` on their list items, for example
  `.wp-block-post.is-featured-post { outline: 3px solid orange; }`. The class is added on the front end only, not in the
  editor preview.
- Sticky posts follow the block's own setting. While there are featured posts, sticky posts keep their normal place.
- The editor preview applies featured and excluded posts, but not the term matching. It leaves out the current post only
  from WordPress 7.1, where core's own preview does.
- Your choice of what to list wins over exclusions: with sticky posts set to **Only**, a sticky post is listed even if
  it is excluded or is the current post.
- A taxonomy that the block already includes terms from is not matched: the filter wins. Excluded terms apply together
  with the matching.
- A current post without terms in a checked taxonomy gives an empty list.

![The Featured Query panel in the Query Loop block settings: featured posts, excluded posts and the current post options.](.wordpress-org/screenshot-03.png)

## How it works

Core builds the query. Core has no setting for featured posts, so the plugin adds them to the query variables and orders
them first. The other posts keep the block's own order: the plugin only puts a `FIELD()` clause in front of it, in
`posts_orderby` at priority 50.

The REST API of public post types takes the same list in a `featured` parameter, which the editor preview uses:
`/wp/v2/posts?featured[]=12&featured[]=7`.

While a single post or page is rendered, the plugin also fills in the block's own settings:

- **Exclude current post** adds the post to core's `query.exclude`.
- **Match current post terms** adds the post's terms to core's `query.taxQuery`.

None of this is saved. Other code sees the filled-in settings in `$block->context['query']`.

Advanced Query Loop replaces core's taxonomy query with its own. The plugin then adds the current post's terms to the
new query again, except in a taxonomy that its filter selects from.

## Patterns

| Pattern             | Shows                                         |
| :------------------ | :-------------------------------------------- |
| Related posts, grid | 3 posts: featured image, title, excerpt, date |
| Related posts, list | 5 posts: title and date                       |

Both use a custom query that leaves out the current post, matches its categories and ignores sticky posts, with a
heading and a "No related posts found." text. They are offered in the inserter and by the Query Loop's **Change
design**.

In WordPress 7 an inserted pattern opens with only its content editable: click **Edit pattern** to get the block's
settings.

![Related posts at the end of a single post: posts from the same category, with the featured post first.](.wordpress-org/screenshot-02.png)

![The Related posts block in the editor: Exclude current post is on and Match current post terms is set to Categories, so only posts from the same category are listed.](.wordpress-org/screenshot-04.png)

![The two Related posts patterns in the Query Loop block's pattern chooser.](.wordpress-org/screenshot-05.png)

## Compatibility

Tested with [Advanced Query Loop](https://wordpress.org/plugins/advanced-query-loop/). The two can be used on the same
block:

- Its taxonomy filter and the term matching are combined, so a post has to match both. In a taxonomy that its filter
  selects from, the filter wins and the current post's terms are not matched. Terms it excludes apply together with the
  matching. An emptied filter is no filter.
- The excluded posts of both are left out, and the current post with them.
- The posts it includes by hand are listed, excluded or not.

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

## Known limits

- The panel is shown for the **Custom** query type only. A **Default** query uses the template's own query, also on
  archives and the front page.
- Featured posts are picked from the block's post type, not from Advanced Query Loop's additional post types.
- With Polylang or WPML, featured posts picked in a template exist in one language only.
- Choosing another design for a block replaces its settings, featured posts included.
- The current post options need a single post or page, unless [a filter](#hooks) gives one. There is none on archives,
  search, feeds or in REST output.
- A list nested in another list uses the post being viewed, not the item of the outer list. See [Hooks](#hooks).
- Child terms don't count, unless added with [a filter](#hooks).
- The patterns are preset for posts and categories. For another post type, check the terms to match.

## Stored settings

| Setting                  | Where in `core/query`             |
| :----------------------- | :-------------------------------- |
| Featured posts           | `query.featured`                  |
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

## Build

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

## Architecture

```
peroks-featured-query.php  Entry point: loads the build, registers the patterns
patterns/                  The two patterns
src/featured-query/        The build entry
    block.php              Fills in core's query, adds the featured posts and loads the editor script
    index.ts, edit.tsx     The panel in the block settings
src/components/            Post selection, post picker, sortable list and term checkboxes
```
