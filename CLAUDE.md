# Peroks Featured Query Loop

WordPress plugin that adds a Featured Query panel to core's Query Loop block: feature posts, exclude posts, leave out
the current post, leave out all child posts and match the current post's terms. Namespace `Peroks\Featured_Query`, text
domain and slug `peroks-featured-query`. PHP 8.2+, WordPress 6.8+. See README.md for the behaviour and DEVELOPERS.md for
the hooks and the architecture.

- `Plugin` is a singleton. A build entry in `src/` has a `block.php` with its hooks and functions, and is required in
  `Plugin`'s constructor. The block patterns are registered by `Plugin` itself.
- `src/featured-query/block.php` sets the current post options in `render_block_context`, through core's `exclude` and
  `taxQuery`, and lets core build the query. `query_loop_block_query_vars` adds the featured posts, restores the
  excluded posts after Advanced Query Loop and, where it has replaced `tax_query`, adds the current post's terms again
  (`add_terms_to_aql_tax_query`). Nothing about the current post is ever saved in the block. `add_featured_post_class`
  (`render_block_core/post-template`) adds `is-featured-post` to the list items of the featured posts with
  `WP_HTML_Tag_Processor`, on the front end only. The plugin ships no front-end CSS.
- `src/featured-query/block.json` only marks the build entry: it is never registered and is left out of the zip.
- The editor script must not import `@wordpress/editor`: it also loads in the widgets editor.
- `build/` is generated, never edit it.
- Check with `npm run lint`, `npm run build` and `composer lint`.
- Translations are made on translate.wordpress.org: the repo has only the `.pot` (`composer i18n:pot`), no `.po`, `.mo`
  or `.json`, and no `Domain Path` header.
- Releases: keep the version equal in the plugin header, `readme.txt` (`Stable tag`) and the first heading of
  `CHANGELOG.md`, which CI checks; push a tag equal to the version. The release workflow runs CI and compares the tag
  with the version before uploading.

## Docs

- **Three files, three audiences:** `README.md` is for site owners and has no code samples (its intro image is
  `.github/hero.png`), `DEVELOPERS.md` is for developers, `readme.txt` is the WordPress.org page. They share wording
  (the "Why" section, which opens the Description of `readme.txt`, the options, the steps to get started and the
  screenshot captions): when one changes, check the other two.
- **Copy** says what the reader gets, not what they don't need or what is missing. No company names.
- **Formatting:** `npm run format` (Prettier) covers the Markdown files.
- `README.md`, `DEVELOPERS.md`, `CHANGELOG.md` and this file stay out of the release zip (`.distignore`); `readme.txt`
  and the `.wordpress-org` assets are the WordPress.org page.
