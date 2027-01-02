# Peroks Featured Query Loop

[![WordPress 6.8+](https://img.shields.io/badge/WordPress-6.8%2B-21759b.svg)](https://wordpress.org/)
[![PHP 8.2+](https://img.shields.io/badge/PHP-8.2%2B-777bb4.svg)](https://www.php.net/)

Display handpicked posts first in any Query Loop, and related posts from the current post's terms.

![Featured posts first in a grid of posts, marked with the site's own star and outline, next to the Featured Query panel with a featured post, excluded posts and the current post options.](.github/hero.png)

## Contents

- [Why Peroks Featured Query Loop](#why-peroks-featured-query-loop)
- [Getting started](#getting-started)
- [Options](#options)
- [Patterns](#patterns)
- [Compatibility](#compatibility)
- [Known limits](#known-limits)
- [For developers](#for-developers)
- [Changelog](#changelog)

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

## Getting started

Add a **Query Loop** block, or select one you already have, set its query type to **Custom** and open **Featured Query**
in the block settings. Or insert one of the [patterns](#patterns).

![The front end: the featured post comes first, although it is the oldest. The other posts follow by date, newest first. The star and the outline are the site's own CSS for the is-featured-post class.](.wordpress-org/screenshot-1.png)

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

- Featured and excluded posts are picked from the published posts of the block's post type.
- To list only posts you choose, feature them and set **Items per page** to their number.
- To style the featured posts, use the class `is-featured-post` on their list items. The class is added on the front end
  only, not in the editor preview.
- Sticky posts follow the block's own setting. While there are featured posts, sticky posts keep their normal place.
- The editor preview applies featured and excluded posts, but not the term matching. It leaves out the current post only
  from WordPress 7.1, where core's own preview does.
- Your choice of what to list wins over exclusions: with sticky posts set to **Only**, a sticky post is listed even if
  it is excluded or is the current post.
- A taxonomy that the block already includes terms from is not matched: the filter wins. Excluded terms apply together
  with the matching.
- A current post without terms in a checked taxonomy gives an empty list.

The options are saved in the Query Loop block. The plugin stores nothing else, so there is nothing to clean up when it
is deleted.

![The Featured Query panel in the Query Loop block settings: featured posts, excluded posts and the current post options.](.wordpress-org/screenshot-3.png)

## Patterns

| Pattern             | Shows                                         |
| :------------------ | :-------------------------------------------- |
| Related posts, grid | 3 posts: featured image, title, excerpt, date |
| Related posts, list | 5 posts: title and date                       |

Both use a custom query that leaves out the current post, matches its categories and ignores sticky posts, with a
heading and a "No related posts found." text. They are offered in the inserter and by the Query Loop's **Change
design**.

After choosing one with **Change design**, check that the query type is **Custom**. WordPress keeps the block's own
query type when you choose a design, and the plugin can't change that without intruding on the core block.

In WordPress 7 an inserted pattern opens with only its content editable: click **Edit pattern** to get the block's
settings.

![Related posts at the end of a single post: posts from the same category, with the featured post first.](.wordpress-org/screenshot-2.png)

![The Related posts block in the editor: Exclude current post is on and Match current post terms is set to Categories, so a visitor sees only posts from the same category.](.wordpress-org/screenshot-4.png)

![The two Related posts patterns in the Query Loop block's pattern chooser.](.wordpress-org/screenshot-5.png)

## Compatibility

Tested with [Advanced Query Loop](https://wordpress.org/plugins/advanced-query-loop/). The two can be used on the same
block:

- Its taxonomy filter and the term matching are combined, so a post has to match both. In a taxonomy that its filter
  selects from, the filter wins and the current post's terms are not matched. Terms it excludes apply together with the
  matching. An emptied filter is no filter.
- The excluded posts of both are left out, and the current post with them.
- The posts it includes by hand are listed, excluded or not.

Tested with [WooCommerce](https://wordpress.org/plugins/woocommerce/): its Product Collection block works as usual, and
a Query Loop can feature products.

## Known limits

- The panel is shown for the **Custom** query type only. A **Default** query uses the template's own query, also on
  archives and the front page.
- Featured posts are picked from the block's post type, not from Advanced Query Loop's additional post types.
- With Polylang or WPML, featured posts picked in a template exist in one language only.
- Choosing another design for a block replaces its settings, featured posts included.
- The current post options need a single post or page, unless [a filter](DEVELOPERS.md#hooks) gives one. There is none
  on archives, search, feeds or in REST output.
- A list nested in another list uses the post being viewed, not the item of the outer list. See
  [Hooks](DEVELOPERS.md#hooks).
- Child terms don't count, unless added with [a filter](DEVELOPERS.md#hooks).
- The patterns are preset for posts and categories. For another post type, check the terms to match.

## For developers

See [DEVELOPERS.md](DEVELOPERS.md) for how the plugin works, its hooks, the stored settings and how to build it. The
source code is at [github.com/peroks/peroks-featured-query](https://github.com/peroks/peroks-featured-query).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
