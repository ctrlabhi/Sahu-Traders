(function () {
  var mode = document.documentElement.dataset.catalogMode;
  if (!mode) return;

  var CONFIG = {
    tiles: {
      mountId: 'tilesShowcaseMount',
      shellClass: 'tiles-showcase-shell',
      kicker: 'PREMIUM COLLECTION',
      title: 'Tiles <span>Collection</span>',
      sub: 'Floor | Wall | Vitrified | Ceramic | Designer Tiles',
      cta: 'Explore Tile Range &rarr;',
      img: '/assets/images/shop/optimized/luxury-bathroom-display-768.webp',
      crumb: 'Tiles Collection',
      catTitle: 'Tiles Categories',
      heading: 'Tiles Collection',
      searchId: 'tilesSearchInput',
      placeholder: 'Search tiles...',
      cats: [
        { label: 'All Tiles', img: '/assets/images/categories/cat-tiles.webp' },
        { label: 'Wall & Floor Tiles', img: '/assets/images/products/tiles/tile-slate-matte.webp' },
        { label: 'Wall Tiles', img: '/assets/images/products/tiles/tile-calacatta-gold.webp' },
        { label: 'Floor Tiles', img: '/assets/images/products/tiles/tile-carrara-white.webp' }
      ]
    },
    cement: {
      mountId: 'cementShowcaseMount',
      shellClass: 'tiles-showcase-shell',
      kicker: 'PREMIUM QUALITY',
      title: 'Cement <span>Collection</span>',
      sub: 'Strong Foundation for Every Construction',
      cta: 'Explore Cement Range &rarr;',
      img: '/assets/images/banners/cement-packshots.webp',
      crumb: 'Cement Collection',
      catTitle: 'Cement Categories',
      heading: 'Cement Collection',
      searchId: 'cSearchInput',
      placeholder: 'Search cement...',
      cats: [
        { label: 'All Cement', img: '/assets/images/categories/cat-cement.webp' },
        { label: 'PPC Cement', img: '/assets/images/categories/cat-cement.webp' },
        { label: 'OPC Cement', img: '/assets/images/categories/cat-cement.webp' },
        { label: 'OPC 43 Grade', img: '/assets/images/categories/cat-cement.webp' }
      ]
    },
    sand: {
      mountId: 'sandShowcaseMount',
      shellClass: 'tiles-showcase-shell',
      kicker: 'CONSTRUCTION ESSENTIALS',
      title: 'Sand &amp; <span>Aggregate Collection</span>',
      sub: 'Balu, Gitti, Stone, Ballast &amp; More for Strong and Durable Construction',
      cta: 'Explore Materials &rarr;',
      img: '/assets/images/products/aggregate/aggregate-20mm-blue-metal.webp',
      crumb: 'Sand &amp; Aggregate',
      catTitle: 'Material Categories',
      heading: 'Sand &amp; Aggregate',
      searchId: 'saSearchInput',
      placeholder: 'Search sand & gitti...',
      cats: [
        { label: 'All Materials', img: '/assets/images/categories/cat-sand.webp' },
        { label: 'Sand (Balu)', img: '/assets/images/categories/cat-sand.webp' },
        { label: 'Aggregate (Gitti)', img: '/assets/images/categories/cat-aggregate.webp' }
      ]
    },
    aggregate: {
      mountId: 'sandShowcaseMount',
      shellClass: 'tiles-showcase-shell',
      kicker: 'CONSTRUCTION ESSENTIALS',
      title: 'Sand &amp; <span>Aggregate Collection</span>',
      sub: 'Balu, Gitti, Stone, Ballast &amp; More for Strong and Durable Construction',
      cta: 'Explore Materials &rarr;',
      img: '/assets/images/products/aggregate/aggregate-20mm-blue-metal.webp',
      crumb: 'Sand &amp; Aggregate',
      catTitle: 'Material Categories',
      heading: 'Sand &amp; Aggregate',
      searchId: 'saSearchInput',
      placeholder: 'Search sand & gitti...',
      cats: [
        { label: 'All Materials', img: '/assets/images/categories/cat-sand.webp' },
        { label: 'Sand (Balu)', img: '/assets/images/categories/cat-sand.webp' },
        { label: 'Aggregate (Gitti)', img: '/assets/images/categories/cat-aggregate.webp' }
      ]
    },
    bricks: {
      mountId: 'bricksShowcaseMount',
      shellClass: 'bricks-main-grid',
      hasRightAside: true,
      kicker: 'CONSTRUCTION MATERIALS',
      title: 'Bricks &amp; <span>Blocks Collection</span>',
      sub: 'Quality Bricks &amp; Blocks for Strong, Durable &amp; Modern Construction',
      cta: 'Explore Bricks &amp; Blocks Range &rarr;',
      img: '/assets/images/banners/bricks-hero.webp',
      crumb: 'Bricks &amp; Blocks',
      catTitle: 'Bricks &amp; Blocks Categories',
      heading: 'Bricks &amp; Blocks',
      searchId: 'bricksSearchInput',
      placeholder: 'Search bricks & blocks...',
      cats: [
        { label: 'All Bricks & Blocks', img: '/assets/images/categories/cat-bricks.webp' },
        { label: 'Red Clay Bricks', img: '/assets/images/categories/cat-bricks.webp' },
        { label: 'Fly Ash Bricks', img: '/assets/images/categories/cat-bricks.webp' }
      ]
    },
    steel: {
      mountId: 'steelShowcaseMount',
      shellClass: 'bricks-main-grid',
      hasRightAside: true,
      kicker: 'CONSTRUCTION STEEL SOLUTIONS',
      title: 'Steel &amp; <span>TMT Collection</span>',
      sub: 'TMT Bars, MS Angles, Channels, Pipes, Rods &amp; Structural Steel for Stronger Construction',
      cta: 'Explore Steel &amp; TMT Range &rarr;',
      img: '/assets/images/banners/steel-hero.webp',
      crumb: 'Steel &amp; TMT',
      catTitle: 'Steel &amp; TMT Categories',
      heading: 'Steel &amp; TMT',
      searchId: 'steelSearchInput',
      placeholder: 'Search steel & TMT...',
      cats: [
        { label: 'All Steel & TMT', img: '/assets/images/categories/cat-steel.webp' },
        { label: 'TMT Rebar', img: '/assets/images/categories/cat-steel.webp' },
        { label: 'Binding Wire', img: '/assets/images/categories/cat-steel.webp' }
      ]
    },
    plumbing: {
      mountId: 'plumbShowcaseMount',
      shellClass: 'bricks-main-grid',
      hasRightAside: true,
      kicker: 'COMPLETE PLUMBING SOLUTIONS',
      title: 'Plumbing <span>Collection</span>',
      sub: 'Pipes, Fittings, CP Fittings, Valves, Tanks &amp; Sanitaryware for Homes &amp; Construction',
      cta: 'Explore Plumbing Range &rarr;',
      img: '/assets/images/banners/plumbing-hero.webp',
      crumb: 'Plumbing &amp; Sanitary',
      catTitle: 'Shop by Category',
      heading: 'Plumbing Products',
      searchId: 'plumbSearchInput',
      placeholder: 'Search plumbing...',
      cats: [
        { label: 'All Plumbing Products', img: '/assets/images/home/plumbing-category.webp' },
        { label: 'CP Fittings (Taps)', img: '/assets/images/home/plumbing-category.webp' },
        { label: 'Kitchen Plumbing', img: '/assets/images/home/plumbing-category.webp' }
      ]
    }
  };

  var c = CONFIG[mode];
  if (!c) return;
  var mount = document.getElementById(c.mountId);
  if (!mount) return;
  mount.hidden = false;

  var skelCount = c.hasRightAside ? 6 : 8;
  var skelCards = '';
  for (var i = 0; i < skelCount; i++) {
    skelCards +=
      '<article class="tile-card-v2" aria-hidden="true">' +
        '<div class="tile-card-media"><div class="cat-shell-skel" style="width:100%;height:100%;"></div></div>' +
        '<div class="tile-card-body">' +
          '<div class="cat-shell-skel" style="height:14px;width:85%;"></div>' +
          '<div class="cat-shell-skel" style="height:12px;width:55%;"></div>' +
          '<div class="cat-shell-skel" style="height:18px;width:45%;margin-top:4px;"></div>' +
          '<div class="cat-shell-skel" style="height:34px;width:100%;margin-top:auto;"></div>' +
        '</div>' +
      '</article>';
  }

  var rightAside = c.hasRightAside
    ? '<aside class="tiles-panel-card" aria-hidden="true" style="padding:14px;"><div class="cat-shell-skel" style="height:20px;width:70%;margin-bottom:12px;"></div><div class="cat-shell-skel" style="height:180px;width:100%;"></div></aside>'
    : '';

  mount.innerHTML =
    '<div class="tiles-redesign-page">' +
      '<div class="tiles-hero-banner">' +
        '<div class="tiles-hero-slide active">' +
          '<div class="tiles-hero-content">' +
            '<p class="tiles-hero-kicker">' + c.kicker + '</p>' +
            '<h1 class="tiles-hero-title">' + c.title + '</h1>' +
            '<p class="tiles-hero-sub">' + c.sub + '</p>' +
            '<span class="tiles-hero-cta">' + c.cta + '</span>' +
          '</div>' +
          '<div class="tiles-hero-media"><img src="' + c.img + '" alt="" width="768" height="320" fetchpriority="high" decoding="sync"></div>' +
        '</div>' +
      '</div>' +
      '<nav class="tiles-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/products.html">All Products</a> &rsaquo; <strong>' + c.crumb + '</strong></nav>' +
      '<div class="' + c.shellClass + '">' +
        '<aside class="tiles-panel-card tiles-cat-sidebar' + (c.hasRightAside ? ' bricks-cat-sidebar' : '') + '">' +
          '<div class="tiles-panel-head"><h3>' + c.catTitle + '</h3></div>' +
          '<div class="tiles-cat-list">' +
            c.cats.map(function (cat, idx) {
              return '<div class="tiles-cat-item' + (idx === 0 ? ' active' : '') + '">' +
                '<img src="' + cat.img + '" alt="" width="38" height="38">' +
                '<span class="tiles-cat-label">' + cat.label + '</span>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</aside>' +
        '<section>' +
          '<div class="tiles-main-header">' +
            '<div class="tiles-main-title-wrap"><h2>' + c.heading + '</h2></div>' +
            '<div class="tiles-toolbar-controls">' +
              '<label>Sort By:</label>' +
              '<select class="tiles-filter-select" disabled><option>Popular</option></select>' +
              '<div class="tiles-view-toggle"><button type="button" class="tiles-view-btn active" aria-label="Grid View">&#9638;</button><button type="button" class="tiles-view-btn" aria-label="List View">&#9776;</button></div>' +
            '</div>' +
          '</div>' +
          '<div class="tiles-filter-bar mobile-collapsed">' +
            '<input type="search" id="' + c.searchId + '" class="tiles-search-inline" placeholder="' + c.placeholder + '">' +
            '<button type="button" class="tiles-mobile-filter-trigger">Filters &#9662;</button>' +
          '</div>' +
          '<div class="tiles-products-grid">' + skelCards + '</div>' +
        '</section>' +
        rightAside +
      '</div>' +
    '</div>';
})();
