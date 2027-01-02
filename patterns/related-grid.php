<?php
/**
 * Three related posts in a grid: featured image, title, excerpt and date.
 *
 * @package peroks-featured-query
 */

declare( strict_types = 1 );

defined( 'ABSPATH' ) || exit;
?>
<!-- wp:query {"query":{"perPage":3,"pages":0,"offset":0,"postType":"post","order":"desc","orderBy":"date","search":"","exclude":[],"featuredPosts":[],"excludeCurrent":true,"sticky":"ignore","inherit":false},"excludeCurrentPost":true,"currentPostTaxonomies":["category"]} -->
<div class="wp-block-query">
	<!-- wp:heading -->
	<h2 class="wp-block-heading"><?php esc_html_e( 'Related posts', 'peroks-featured-query' ); ?></h2>
	<!-- /wp:heading -->

	<!-- wp:post-template {"layout":{"type":"grid","columnCount":3}} -->
		<!-- wp:post-featured-image {"isLink":true,"aspectRatio":"3/2"} /-->
		<!-- wp:post-date /-->
		<!-- wp:post-title {"level":3,"isLink":true} /-->
		<!-- wp:post-excerpt {"excerptLength":25} /-->
	<!-- /wp:post-template -->

	<!-- wp:query-no-results -->
		<!-- wp:paragraph -->
		<p><?php esc_html_e( 'No related posts found.', 'peroks-featured-query' ); ?></p>
		<!-- /wp:paragraph -->
	<!-- /wp:query-no-results -->
</div>
<!-- /wp:query -->
