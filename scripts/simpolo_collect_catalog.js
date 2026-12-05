const https = require('https');
const fs = require('fs');
const path = require('path');

const STAGING_DIR = path.join(__dirname, 'simpolo-staging');
const AGENT = new https.Agent({ keepAlive: true, maxSockets: 10 });

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function fetchHtml(url, retries = 3) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      agent: AGENT,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      timeout: 25000
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = res.headers.location.startsWith('http')
          ? res.headers.location
          : new URL(res.headers.location, url).href;
        res.resume();
        return resolve(fetchHtml(nextUrl, retries));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 500 && retries > 0) {
          setTimeout(() => fetchHtml(url, retries - 1).then(resolve, reject), 1000);
          return;
        }
        resolve({ status: res.statusCode, data });
      });
    });
    req.on('error', err => {
      if (retries > 0) {
        setTimeout(() => fetchHtml(url, retries - 1).then(resolve, reject), 1000);
      } else {
        reject(err);
      }
    });
    req.on('timeout', () => {
      req.destroy();
      if (retries > 0) {
        setTimeout(() => fetchHtml(url, retries - 1).then(resolve, reject), 1000);
      } else {
        reject(new Error('Timeout'));
      }
    });
  });
}

function extractNextData(html) {
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}

function loadJson(filePath, fallback) {
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  return fallback;
}

function saveJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function trimTileProduct(p, url) {
  return {
    sourceUrl: url,
    id: p.id,
    collection_id: p.collection_id,
    product_code: p.product_code || null,
    collection_name: p.collection_name || null,
    collection_slug: p.collection_slug || null,
    subcollection_name: p.subcollection_name || null,
    product_name: p.product_name || null,
    slug: p.slug || null,
    description: p.description || null,
    application_description: p.application_description || null,
    size: p.size || null,
    thickness: p.thickness || null,
    finish: p.finish || null,
    color: p.color || null,
    look_n_feel: p.look_n_feel || null,
    pattern: p.pattern || null,
    indoor_outdoor: p.indoor_outdoor || null,
    type_of_body: p.type_of_body || null,
    surface: p.surface || null,
    classification_of_surface: p.classification_of_surface || null,
    feature_of_surface: p.feature_of_surface || null,
    moh_value: p.moh_value || null,
    r_value: p.r_value || null,
    pei_value: p.pei_value || null,
    tiles_per_box: p.tiles_per_box || null,
    area_per_piece: p.area_per_piece || null,
    area_per_box: p.area_per_box || null,
    locations: p.locations || null,
    application: p.application || null,
    label: p.label || null,
    view_link: p.view_link || null,
    catalogue: p.catalogue || null,
    technical_guide: p.technical_guide || null,
    selection_guide: p.selection_guide || null,
    installation_guide: p.installation_guide || null,
    features: Array.isArray(p.features) ? p.features.map(f => f.name).filter(Boolean) : [],
    categories: Array.isArray(p.categories) ? p.categories : [],
    gallery: Array.isArray(p.gallery) ? p.gallery.map(g => g.image).filter(Boolean) : [],
    inner_image: p.inner_image || null,
    living_room_image: p.living_room_image || null,
    bathware_image: p.bathware_image || null,
    kitchen_image: p.kitchen_image || null,
    balcony_image: p.balcony_image || null,
    elevation_image: p.elevation_image || null,
    texture_image: p.texture_image || null,
    mosaic_image: p.mosaic_image || null
  };
}

function trimBathwareProduct(p, url) {
  return {
    sourceUrl: url,
    id: p.id,
    types: p.types || null,
    types_slug: p.types_slug || null,
    category: p.category || null,
    category_slug: p.category_slug || null,
    sub_item: p.sub_item || null,
    product_name: p.product_name || null,
    product_code: p.product_code || null,
    slug: p.slug || null,
    description: p.description || null,
    application_description: p.application_description || null,
    trap_distance: p.trap_distance || null,
    length: p.length || null,
    width: p.width || null,
    height: p.height || null,
    features: p.features || null,
    images: Array.isArray(p.images) ? p.images.filter(Boolean) : [],
    catalogue: p.catalogue || null,
    technical_guide: p.technical_guide || null,
    selection_guide: p.selection_guide || null,
    installation_guide: p.installation_guide || null,
    view_link: p.view_link || null
  };
}

function trimCollection(d, url) {
  return {
    sourceUrl: url,
    title: d.title || null,
    slug: d.slug || null,
    meta_title: d.meta_title || null,
    meta_description: d.meta_description || null,
    banner_image: d.banner_image || null,
    mobile_banner: d.mobile_banner || null,
    catalogue: d.catalogue || null,
    sub_collections_count: Array.isArray(d.sub_collections) ? d.sub_collections.length : 0,
    hotspot_images: Array.isArray(d.sub_collections)
      ? d.sub_collections.map(sc => ({ name: sc.name, image: sc.image })).filter(x => x.image)
      : []
  };
}

async function runBatch(urls, outFile, transformFn, failures, label) {
  const existing = loadJson(outFile, {});
  const todo = urls.filter(u => !existing[u]);
  console.log(`[${label}] Total: ${urls.length}, Already done: ${urls.length - todo.length}, Remaining: ${todo.length}`);

  let idx = 0;
  let completed = 0;
  const concurrency = 8;

  async function worker() {
    while (idx < todo.length) {
      const currentIdx = idx++;
      const url = todo[currentIdx];
      try {
        const res = await fetchHtml(url);
        if (res.status !== 200) {
          failures.push({ label, url, reason: `HTTP ${res.status}` });
        } else {
          const nd = extractNextData(res.data);
          const pageProps = nd && nd.props && nd.props.pageProps;
          const record = transformFn(pageProps, url);
          if (record) {
            existing[url] = record;
          } else {
            failures.push({ label, url, reason: 'Missing expected pageProps data' });
          }
        }
      } catch (err) {
        failures.push({ label, url, reason: err.message });
      }
      completed++;
      if (completed % 50 === 0 || completed === todo.length) {
        saveJson(outFile, existing);
        console.log(`[${label}] Progress: ${completed}/${todo.length} (Saved: ${Object.keys(existing).length})`);
      }
      await sleep(30);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, Math.max(1, todo.length)) }, () => worker());
  await Promise.all(workers);
  saveJson(outFile, existing);
  return existing;
}

async function main() {
  const locs = loadJson(path.join(STAGING_DIR, 'sitemap_locs.json'), []);
  const collectionUrls = locs.filter(u => u.includes('/tiles/collection/') && !u.endsWith('/tiles/collection'));
  const tileUrls = locs.filter(u => u.includes('/product-detail/') && !u.includes('/bathware/'));
  const bathwareUrls = locs.filter(u => u.includes('/bathware/product-detail/'));

  const failuresFile = path.join(STAGING_DIR, 'collection_failures.json');
  const failures = [];

  await runBatch(
    collectionUrls,
    path.join(STAGING_DIR, 'collected_collections.json'),
    (pp, url) => (pp && pp.data && pp.data.title ? trimCollection(pp.data, url) : null),
    failures,
    'Collections'
  );

  await runBatch(
    tileUrls,
    path.join(STAGING_DIR, 'collected_tiles.json'),
    (pp, url) => (pp && pp.productData && pp.productData.product_name ? trimTileProduct(pp.productData, url) : null),
    failures,
    'Tiles'
  );

  await runBatch(
    bathwareUrls,
    path.join(STAGING_DIR, 'collected_bathware.json'),
    (pp, url) => (pp && pp.productData && pp.productData.product_name ? trimBathwareProduct(pp.productData, url) : null),
    failures,
    'Bathware'
  );

  saveJson(failuresFile, failures);
  console.log('Done! Total failures:', failures.length);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
