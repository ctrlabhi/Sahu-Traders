const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STAGING = path.join(__dirname, 'simpolo-staging');

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function toTitleCase(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b([a-zA-Z])([a-zA-Z]*)/g, (_, first, rest) => first.toUpperCase() + rest.toLowerCase());
}

function splitCsv(val) {
  if (!val) return [];
  return String(val)
    .split(',')
    .map(s => s.trim())
    .filter(s => s && s !== '-' && s.toLowerCase() !== 'null');
}

function safeSlug(s) {
  return String(s || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function isApplicationImage(imgPath) {
  const base = path.basename(imgPath).toLowerCase();
  return /(-p|_p|preview_app|lifestyle|room)\.(jpg|jpeg|png|webp)$/i.test(base) || base.includes('&');
}

function main() {
  const existingProducts = loadJson(path.join(ROOT, 'data/products.json'));
  const collections = loadJson(path.join(STAGING, 'collected_collections.json'));
  const tiles = loadJson(path.join(STAGING, 'collected_tiles.json'));
  const bathware = loadJson(path.join(STAGING, 'collected_bathware.json'));
  const imageManifest = loadJson(path.join(STAGING, 'image_manifest.json'));

  const nonSimpolo = existingProducts.filter(p => String(p.brand || '').toLowerCase() !== 'simpolo');
  const existingSimpolo = existingProducts.filter(p => String(p.brand || '').toLowerCase() === 'simpolo').map(p => ({
    ...p,
    simpoloType: p.simpoloType || 'tiles',
    availabilityStatus: p.availabilityStatus || 'Check Availability',
    priceVerificationStatus: p.priceVerificationStatus || 'indicative',
    imageProvenance: p.imageProvenance || 'Representative Image'
  }));

  // Map collection slug -> local banner image
  const collectionBannerMap = {};
  const collectionList = [];
  for (const col of Object.values(collections)) {
    const cSlug = safeSlug(col.slug || col.title);
    const localBanner = col.banner_image && imageManifest[col.banner_image]
      ? imageManifest[col.banner_image]
      : null;
    if (localBanner && fs.existsSync(path.join(ROOT, localBanner))) {
      collectionBannerMap[cSlug] = localBanner;
      collectionBannerMap[String(col.title || '').toUpperCase()] = localBanner;
    }
    collectionList.push({
      title: col.title,
      slug: cSlug,
      bannerImage: localBanner,
      metaDescription: col.meta_description || null,
      sourceUrl: col.sourceUrl,
      productCount: 0
    });
  }

  const usedIds = new Set([...nonSimpolo, ...existingSimpolo].map(p => p.id));
  const simpoloSources = [];
  const newSimpoloTiles = [];
  const newSimpoloBathware = [];
  const collectionCounts = {};

  // Process Tiles
  for (const t of Object.values(tiles)) {
    const slug = safeSlug(t.slug || t.product_name || t.product_code);
    let id = `simpolo-tile-${slug}`;
    let counter = 2;
    while (usedIds.has(id)) {
      id = `simpolo-tile-${slug}-${counter++}`;
    }
    usedIds.add(id);

    const rawName = toTitleCase(t.product_name || slug);
    const name = rawName.toLowerCase().startsWith('simpolo') ? rawName : `Simpolo ${rawName}`;
    const collection = t.collection_name ? String(t.collection_name).trim() : null;
    const collectionSlug = t.collection_slug ? safeSlug(t.collection_slug) : (collection ? safeSlug(collection) : null);

    if (collection) {
      collectionCounts[collection] = (collectionCounts[collection] || 0) + 1;
    }

    const sizes = splitCsv(t.size);
    const thicknesses = splitCsv(t.thickness);
    const finishes = splitCsv(t.finish);
    const colors = splitCsv(t.color);
    const appRaw = [...splitCsv(t.application), ...splitCsv(t.locations)]
      .map(s => toTitleCase(s))
      .filter((v, i, a) => a.indexOf(v) === i);

    let subcategory = 'Vitrified Tiles';
    const appLower = String(t.application || '').toLowerCase();
    if (appLower.includes('wall') && appLower.includes('floor')) subcategory = 'Wall & Floor Tiles';
    else if (appLower.includes('wall')) subcategory = 'Wall Tiles';
    else if (appLower.includes('floor')) subcategory = 'Floor Tiles';

    // Resolve images from manifest
    const gallery = Array.isArray(t.gallery) ? t.gallery.filter(Boolean) : [];
    const exactRemote = gallery.filter(g => !isApplicationImage(g) && imageManifest[g]);
    const appRemote = gallery.filter(g => isApplicationImage(g) && imageManifest[g]);
    const orderedRemote = [...exactRemote, ...appRemote];

    const localImages = orderedRemote
      .map(r => imageManifest[r])
      .filter(rel => rel && fs.existsSync(path.join(ROOT, rel)))
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 3);

    let imageProvenance = 'Model Photo Unavailable';
    if (exactRemote.length > 0 && localImages.length > 0) {
      imageProvenance = 'Exact Model Image';
    } else if (localImages.length > 0) {
      imageProvenance = 'Manufacturer Application Image';
    } else if (collectionSlug && collectionBannerMap[collectionSlug]) {
      localImages.push(collectionBannerMap[collectionSlug]);
      imageProvenance = 'Representative Image';
    }

    const specs = {};
    if (t.product_code) specs['Model Code'] = t.product_code;
    if (collection) specs['Collection'] = collection;
    if (sizes.length) specs['Available Sizes'] = sizes.join(', ');
    if (thicknesses.length) specs['Thickness'] = thicknesses.join(', ');
    if (finishes.length) specs['Surface Finish'] = finishes.join(', ');
    if (colors.length) specs['Color'] = colors.join(', ');
    if (t.look_n_feel) specs['Look & Feel'] = t.look_n_feel;
    if (t.type_of_body) specs['Body Type'] = t.type_of_body;
    if (t.pattern) specs['Pattern'] = t.pattern;
    if (t.indoor_outdoor) specs['Placement'] = t.indoor_outdoor;
    if (appRaw.length) specs['Applications'] = appRaw.join(', ');
    if (t.tiles_per_box) specs['Tiles / Box'] = String(t.tiles_per_box);
    if (t.area_per_box) specs['Coverage / Box'] = `${t.area_per_box} sq.ft`;

    const keywords = [
      'simpolo', 'tile', 'tiles',
      collection, t.product_code, t.look_n_feel, t.type_of_body,
      ...colors, ...finishes, ...sizes, ...appRaw
    ].filter(Boolean).map(s => String(s).toLowerCase());

    newSimpoloTiles.push({
      id,
      name,
      category: 'Tiles & Wall Tiles',
      categorySlug: 'tiles',
      subcategory,
      simpoloType: 'tiles',
      brand: 'Simpolo',
      brandStatus: 'confirmed',
      modelCode: t.product_code || null,
      collection,
      collectionSlug,
      subcollection: t.subcollection_name || null,
      sizes,
      thicknesses,
      finishes,
      colors,
      applications: appRaw,
      lookAndFeel: t.look_n_feel || null,
      bodyType: t.type_of_body || null,
      packaging: {
        tilesPerBox: t.tiles_per_box || null,
        areaPerBox: t.area_per_box || null,
        areaPerPiece: t.area_per_piece || null
      },
      features: t.features || [],
      description: t.description || t.application_description || null,
      specifications: specs,
      image: localImages[0] || null,
      images: localImages,
      imageProvenance,
      price: null,
      unit: 'Sq. Ft.',
      minimumQuantity: 1,
      featured: false,
      priceVerificationStatus: 'contact_for_price',
      availabilityStatus: 'Check Availability',
      sourceUrl: t.sourceUrl,
      searchKeywords: [...new Set(keywords)]
    });

    simpoloSources.push({
      id,
      name,
      modelCode: t.product_code || null,
      simpoloType: 'tiles',
      collection,
      sourceUrl: t.sourceUrl,
      imageProvenance,
      verifiedAt: '2026-12-05'
    });
  }

  // Process Bathware
  for (const b of Object.values(bathware)) {
    const slug = safeSlug(b.slug || b.product_name || b.product_code);
    let id = `simpolo-bath-${slug}`;
    let counter = 2;
    while (usedIds.has(id)) {
      id = `simpolo-bath-${slug}-${counter++}`;
    }
    usedIds.add(id);

    const rawName = toTitleCase(b.product_name || slug);
    const name = rawName.toLowerCase().startsWith('simpolo') ? rawName : `Simpolo ${rawName}`;
    const subcat = String(b.category || b.types || 'Bathware').replace(/\s+/g, ' ').trim();
    const collection = b.types ? String(b.types).trim() : subcat;

    const imgs = Array.isArray(b.images) ? b.images.filter(Boolean) : [];
    const localImages = imgs
      .map(r => imageManifest[r])
      .filter(rel => rel && fs.existsSync(path.join(ROOT, rel)))
      .filter((v, i, a) => a.indexOf(v) === i)
      .slice(0, 3);

    const imageProvenance = localImages.length > 0 ? 'Exact Model Image' : 'Model Photo Unavailable';

    const dims = (b.length || b.width || b.height)
      ? `${b.length || '-'} × ${b.width || '-'} × ${b.height || '-'} mm`
      : null;

    const specs = {};
    if (b.product_code) specs['Model Code'] = b.product_code;
    if (subcat) specs['Category'] = subcat;
    if (b.types) specs['Type'] = b.types;
    if (dims) specs['Dimensions (L×W×H)'] = dims;
    if (b.trap_distance) specs['Trap Distance'] = String(b.trap_distance);

    const keywords = [
      'simpolo', 'bathware', 'sanitaryware', 'plumbing',
      subcat, collection, b.product_code
    ].filter(Boolean).map(s => String(s).toLowerCase());

    newSimpoloBathware.push({
      id,
      name,
      category: 'Plumbing & Sanitary',
      categorySlug: 'plumbing',
      subcategory: subcat,
      simpoloType: 'bathware',
      brand: 'Simpolo',
      brandStatus: 'confirmed',
      modelCode: b.product_code || null,
      collection,
      collectionSlug: safeSlug(collection),
      sizes: dims ? [dims] : [],
      finishes: [],
      colors: [],
      applications: ['Bathroom', 'Sanitaryware'],
      description: b.description || b.application_description || null,
      specifications: specs,
      image: localImages[0] || null,
      images: localImages,
      imageProvenance,
      price: null,
      unit: 'Piece',
      minimumQuantity: 1,
      featured: false,
      priceVerificationStatus: 'contact_for_price',
      availabilityStatus: 'Check Availability',
      sourceUrl: b.sourceUrl,
      searchKeywords: [...new Set(keywords)]
    });

    simpoloSources.push({
      id,
      name,
      modelCode: b.product_code || null,
      simpoloType: 'bathware',
      collection,
      sourceUrl: b.sourceUrl,
      imageProvenance,
      verifiedAt: '2026-12-05'
    });
  }

  collectionList.forEach(c => {
    const key = Object.keys(collectionCounts).find(k => k.toLowerCase() === String(c.title || '').toLowerCase());
    if (key) c.productCount = collectionCounts[key];
  });

  const mergedProducts = [
    ...existingSimpolo,
    ...nonSimpolo,
    ...newSimpoloTiles,
    ...newSimpoloBathware
  ];

  fs.writeFileSync(path.join(ROOT, 'data/products.json'), JSON.stringify(mergedProducts, null, 2));
  fs.writeFileSync(path.join(ROOT, 'data/simpolo-product-sources.json'), JSON.stringify(simpoloSources, null, 2));
  fs.writeFileSync(path.join(ROOT, 'data/simpolo-collections.json'), JSON.stringify(collectionList, null, 2));

  const provStats = {};
  [...newSimpoloTiles, ...newSimpoloBathware].forEach(p => {
    provStats[p.imageProvenance] = (provStats[p.imageProvenance] || 0) + 1;
  });

  console.log('=== MERGE SUMMARY ===');
  console.log('Non-Simpolo preserved:', nonSimpolo.length);
  console.log('Existing Simpolo preserved:', existingSimpolo.length);
  console.log('New Simpolo Tiles:', newSimpoloTiles.length);
  console.log('New Simpolo Bathware:', newSimpoloBathware.length);
  console.log('Total Catalogue Products:', mergedProducts.length);
  console.log('Image Provenance Breakdown:', provStats);
  console.log('products.json size (MB):', (fs.statSync(path.join(ROOT, 'data/products.json')).size / 1024 / 1024).toFixed(2));
}

main();
