=== Peroks Featured Query Loop ===
Contributors: peroks
Tags: featured posts, query loop, related posts, block
Requires at least: 6.8
Tested up to: 7.2
Requires PHP: 8.2
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Display handpicked posts first in any Query Loop, and related posts from the current post's terms.

== Description ==

Display handpicked posts first, and show related posts matching the category or tags of the current post.

* **Handpicked featured posts:** Display the most important posts first, in the order you choose, on your front page, on an archive or under an article. Other posts keep appearing after them.
* **Style the featured posts:** Each featured post in the list gets the CSS class `is-featured-post`, for your theme or Additional CSS to style. The plugin adds no styles of its own.
* **Related posts:** Add them to a single template once. Each post then shows others that share its category, tag or custom taxonomy term, and matching posts join as you publish them. Optionally show handpicked posts first.
* **Leave posts out:** Automatically exclude the current post, or handpick posts to leave out.
* **Any post type:** Use it with posts, pages or custom post types.
* **Built on Query Loop:** It is the WordPress Query Loop you know, with just a few extra options and no frontend scripts or styles.
* **No lock-in:** If you deactivate the plugin, your lists still work as ordinary Query Loops.
* **Tested with Advanced Query Loop:** Use both on the same block.

= Getting started =

Add a Query Loop block, or select one you already have, set its query type to **Custom** and open **Featured Query** in the block settings, or insert one of the two patterns.

= Options =

Featured and related posts are built with WordPress's own **Query Loop** block, so they look the way you design them and follow your theme. The plugin adds a **Featured Query** panel to the block's settings:

* **Featured posts:** posts you choose yourself, listed first, in the order you set. Only the order changes: the list's filters apply.
* **Excluded posts:** posts left out of the list.
* **Exclude current post:** the post being viewed is left out of the list.
* **Exclude all child posts:** child posts are left out of the list, for hierarchical post types.
* **Match current post terms:** only posts sharing a term with the post being viewed, such as a category or a tag. With several taxonomies checked, a post has to share a term in each of them.

The options work for any post type, on any Query Loop block with the **Custom** query type, in posts, pages, templates and template parts. Each one is off until you set it, and page numbers, result counts and the "no results" text follow the same list.

Featured and excluded posts are picked from the published posts of the block's post type.

= Ready-made patterns =

* **Related posts, grid:** three posts with featured image, title, excerpt and date.
* **Related posts, list:** five posts with title and date.

Both show posts in the same category as the post being viewed. Insert them like any other pattern, or choose one with **Change design** on a Query Loop block.

After choosing one there, check that the query type is **Custom**. WordPress keeps the block's own query type when you choose a design, and the plugin can't change that without intruding on the core block.

= Compatibility =

Tested with Advanced Query Loop. The two plugins can be used on the same block, and the excluded posts of both are left out. A taxonomy filter in Advanced Query Loop is combined with matching the current post's terms, except in a taxonomy the filter selects from, and posts it includes by hand are always listed.

Tested with WooCommerce: its Product Collection block works as usual, and a Query Loop can feature products.

= Source code =

The uncompressed JavaScript, TypeScript and CSS, the build tools and the full documentation ([DEVELOPERS.md](https://github.com/peroks/peroks-featured-query/blob/main/DEVELOPERS.md)) are at [github.com/peroks/peroks-featured-query](https://github.com/peroks/peroks-featured-query). Build with `npm ci && npm run build`.

== Installation ==

1. Install and activate the plugin from the Plugins screen.
2. See Getting started above.

== Frequently Asked Questions ==

= Why is there no Featured Query panel? =

The panel shows for the **Custom** query type only. A Query Loop set to **Default** uses the template's own query, so the options don't apply to it.

= I inserted a pattern. Where are the settings? =

WordPress 7 opens an inserted pattern with only its content editable. Click **Edit pattern** to get all the block's settings, including Featured Query.

= Can I list only the posts I choose? =

Yes. Feature them and set **Items per page** to the number of posts you chose.

= How do I style the featured posts? =

Each featured post in the list gets the CSS class `is-featured-post` on its list item. Use it in your theme or in Additional CSS, for example `.wp-block-post.is-featured-post { outline: 3px solid orange; }`. The class is added on the front end only, not in the editor preview.

= Why is a featured post missing from the list? =

Featured posts are only moved to the front. A post that the list's filters leave out, or that is not published, is not shown.

= What happens to sticky posts? =

They follow the Query Loop's own sticky setting. While a list has featured posts, sticky posts keep their normal place in it instead of being moved to the top.

= Can I feature posts of several post types? =

Featured posts are picked from the post type chosen in the Query Loop block.

= How does it work with Polylang or WPML? =

Featured posts picked in a template are posts in one language. Choose them in the content of each translation instead.

= Why did my featured posts disappear when I changed the design? =

Choosing a design replaces the Query Loop block and its settings.

= Why does the editor show the current post? =

The editor preview lists featured posts first and leaves out excluded posts. Match current post terms takes effect when a visitor views a post, and before WordPress 7.1 so does Exclude current post.

= Why do the current post options do nothing on an archive or search page? =

There is no current post on those pages. Exclude current post and Match current post terms apply when a single post or page is viewed. Featured posts and Excluded posts work there with a Custom query.

= Why is an excluded post still listed? =

Your choice of what to list wins. With the sticky posts setting on **Only**, or with posts included by hand in Advanced Query Loop, those posts are listed whatever is excluded.

= Are subcategories matched? =

No. A post is matched when it shares the same term as the post being viewed.

== Screenshots ==

1. The front end: the featured post comes first, although it is the oldest. The other posts follow by date, newest first. The star and the outline are the site's own CSS for the is-featured-post class.
2. Related posts at the end of a single post: posts from the same category, with the featured post first.
3. The Featured Query panel in the Query Loop block settings: featured posts, excluded posts and the current post options.
4. The Related posts block in the editor: Exclude current post is on and Match current post terms is set to Categories, so a visitor sees only posts from the same category.
5. The two Related posts patterns in the Query Loop block's pattern chooser.

== Changelog ==

= 1.0.0 =
* Initial release.
* "Featured Query" panel on the Query Loop block, to feature posts, exclude posts, leave out the current post, leave out all child posts and match the current post's terms.
* Featured posts get the CSS class `is-featured-post`.
* Patterns "Related posts, grid" and "Related posts, list".
* Works with Advanced Query Loop.
* Filters for the current post and the terms to match.
