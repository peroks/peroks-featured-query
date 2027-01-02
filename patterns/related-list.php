<?php
/**
 * Five related posts in a list: title and date.
 *
 * @package peroks-featured-query
 */

declare( strict_types = 1 );

defined( 'ABSPATH' ) || exit;
?>
<!-- wp:query {"query":{"perPage":5,"pages":0,"offset":0,"postType":"post","order":"desc","orderBy":"date","search":"","exclude":[],"featuredPosts":[],"excludeCurrent":true,"sticky":"ignore","inherit":false},"excludeCurrentPost":true,"currentPostTaxonomies":["category"]} -->
<div class="wp-block-query">
	<!-- wp:heading -->
	<h2 class="wp-block-heading"><?php esc_html_e( 'Related posts', 'peroks-featured-query' ); ?></h2>
	<!-- /wp:heading -->

	<!-- wp:post-template -->
		<!-- wp:post-title {"level":3,"isLink":true} /-->
		<!-- wp:post-date /-->
	<!-- /wp:post-template -->

	<!-- wp:query-no-results -->
		<!-- wp:paragraph -->
		<p><?php esc_html_e( 'No related posts found.', 'peroks-featured-query' ); ?></p>
		<!-- /wp:paragraph -->
	<!-- /wp:query-no-results -->
</div>
<!-- /wp:query -->
