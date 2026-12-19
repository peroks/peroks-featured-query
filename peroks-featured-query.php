<?php
/**
 * Plugin Name:       Peroks Featured Query Loop
 * Description:       Display handpicked posts first in any Query Loop, and related posts from the current post's terms.
 * Plugin URI:        https://github.com/peroks/peroks-featured-query
 * Version:           1.0.0
 * Requires at least: 6.8
 * Requires PHP:      8.2
 * Author:            Peroks
 * Author URI:        https://github.com/peroks
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       peroks-featured-query
 *
 * @package peroks-featured-query
 */

declare( strict_types = 1 );
namespace Peroks\Featured_Query;

defined( 'ABSPATH' ) || exit;

/**
 * The plugin main class.
 */
class Plugin {
	/**
	 * The full path to this file.
	 *
	 * @var string The plugin file.
	 */
	const FILE = __FILE__;

	/**
	 * The plugin instance.
	 */
	private static Plugin $instance;

	/**
	 * Gets a new or existing plugin instance.
	 */
	public static function instance(): Plugin {
		return self::$instance ??= new static();
	}

	/**
	 * Loads the parts in `build/` and adds the plugin hooks.
	 */
	protected function __construct() {
		require_once static::path( 'build/featured-query/block.php' );
		add_action( 'init', [ $this, 'register_patterns' ] );
	}

	/**
	 * Registers the patterns. Each is also offered by the Query Loop's own design chooser.
	 *
	 * This method is public because it is a hook callback.
	 */
	public function register_patterns(): void {
		register_block_pattern( 'peroks-featured-query/related-grid', [
			'title'       => __( 'Related posts, grid', 'peroks-featured-query' ),
			'description' => __( 'Three related posts in a grid, with featured image, title, excerpt and date.', 'peroks-featured-query' ),
			'filePath'    => static::path( 'patterns/related-grid.php' ),
			'blockTypes'  => [ 'core/query' ],
			'categories'  => [ 'posts' ],
		] );

		register_block_pattern( 'peroks-featured-query/related-list', [
			'title'         => __( 'Related posts, list', 'peroks-featured-query' ),
			'description'   => __( 'Five related posts in a list, with title and date.', 'peroks-featured-query' ),
			'filePath'      => static::path( 'patterns/related-list.php' ),
			'blockTypes'    => [ 'core/query' ],
			'categories'    => [ 'posts' ],
			'viewportWidth' => 600,
		] );
	}

	/**
	 * Gets a full filesystem path from a local path.
	 *
	 * @param string $path The local path relative to this plugin's root directory.
	 *
	 * @return string The full filesystem path.
	 */
	public static function path( string $path = '' ): string {
		$path = ltrim( trim( $path ), '/' );
		return plugin_dir_path( self::FILE ) . $path;
	}

	/**
	 * Gets the URL to the given local path.
	 *
	 * @param string $path The local path relative to this plugin's root directory.
	 *
	 * @return string The URL.
	 */
	public static function url( string $path = '' ): string {
		$path = ltrim( trim( $path ), '/' );
		return plugins_url( $path, self::FILE );
	}
}

// Initialize the plugin and notify that it's fully loaded and ready.
add_action( 'plugins_loaded', function () {
	do_action( 'peroks_featured_query_loaded', Plugin::instance() );
}, 20 );
