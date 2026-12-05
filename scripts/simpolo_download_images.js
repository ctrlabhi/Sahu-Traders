const https = require('https');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const STAGING = path.join(__dirname, 'simpolo-staging');
const S3_BASE = 'https://simpolo-web.s3.ap-south-1.amazonaws.com/';
const AGENT = new https.Agent({ keepAlive: true, maxSockets: 12 });

function fetchBuffer(url, retries = 2) {
  const attempt = () => new Promise((resolve, reject) => {
    let settled = false;
    const done = (fn, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(hardTimer);
      fn(val);
    };
    const req = https.get(url, {
      agent: AGENT,
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 15000
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = res.headers.location.startsWith('http')
          ? res.headers.location
          : new URL(res.headers.location, url).href;
        res.resume();
        return done(resolve, attemptRedirect(nextUrl));
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('error', err => done(reject, err));
      res.on('end', () => {
        if (res.statusCode === 200) {
          done(resolve, { status: 200, buffer: Buffer.concat(chunks) });
        } else {
          done(resolve, { status: res.statusCode, buffer: null });
        }
      });
    });
    const hardTimer = setTimeout(() => {
      req.destroy();
      done(reject, new Error('Hard timeout'));
    }, 18000);
    req.on('error', err => done(reject, err));
    req.on('timeout', () => { req.destroy(); done(reject, new Error('Timeout')); });
  });

  const attemptRedirect = (nextUrl) => fetchBuffer(nextUrl, retries);

  return attempt().catch(err => {
    if (retries > 0) {
      return new Promise(r => setTimeout(r, 500)).then(() => fetchBuffer(url, retries - 1));
    }
    throw err;
  });
}

function encodeRemotePath(relPath) {
  return S3_BASE + relPath.split('/').map(seg => encodeURIComponent(seg)).join('/');
}

function safeSlug(s) {
  return String(s || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function isApplicationImage(imgPath) {
  const base = path.basename(imgPath).toLowerCase();
  return /(-p|_p|preview_app|lifestyle|room)\.(jpg|jpeg|png|webp)$/i.test(base) || base.includes('&');
}

function pickTileImages(tile) {
  const g = Array.isArray(tile.gallery) ? tile.gallery.filter(Boolean) : [];
  if (g.length === 0) return [];
  const exact = g.filter(p => !isApplicationImage(p));
  const app = g.filter(p => isApplicationImage(p));
  const picked = [];
  if (exact.length > 0) {
    picked.push({ remote: exact[0], provenance: 'Exact Model Image' });
    if (app.length > 0) picked.push({ remote: app[0], provenance: 'Manufacturer Application Image' });
    else if (exact.length > 1) picked.push({ remote: exact[1], provenance: 'Exact Model Image' });
  } else {
    picked.push({ remote: g[0], provenance: 'Manufacturer Application Image' });
    if (g.length > 1) picked.push({ remote: g[1], provenance: 'Manufacturer Application Image' });
  }
  return picked;
}

function pickBathwareImages(item) {
  const imgs = Array.isArray(item.images) ? item.images.filter(Boolean) : [];
  return imgs.slice(0, 2).map((remote, idx) => ({
    remote,
    provenance: idx === 0 ? 'Exact Model Image' : 'Manufacturer Application Image'
  }));
}

async function main() {
  const collections = JSON.parse(fs.readFileSync(path.join(STAGING, 'collected_collections.json'), 'utf8'));
  const tiles = JSON.parse(fs.readFileSync(path.join(STAGING, 'collected_tiles.json'), 'utf8'));
  const bathware = JSON.parse(fs.readFileSync(path.join(STAGING, 'collected_bathware.json'), 'utf8'));

  const tilesDir = path.join(ROOT, 'assets/images/products/simpolo/tiles');
  const bathDir = path.join(ROOT, 'assets/images/products/simpolo/bathware');
  const colDir = path.join(ROOT, 'assets/images/products/simpolo/collections');
  const brandsDir = path.join(ROOT, 'assets/images/brands');
  [tilesDir, bathDir, colDir, brandsDir].forEach(d => fs.mkdirSync(d, { recursive: true }));

  // Download official Simpolo logo
  const logoOut = path.join(brandsDir, 'simpolo-logo.webp');
  if (!fs.existsSync(logoOut)) {
    const logoRes = await fetchBuffer(S3_BASE + 'uploads/media/logo/black-logo-400-x-252.png');
    if (logoRes.status === 200 && logoRes.buffer) {
      await sharp(logoRes.buffer).webp({ quality: 90 }).toFile(logoOut);
      console.log('Saved official Simpolo logo -> assets/images/brands/simpolo-logo.webp');
    } else {
      console.log('Logo S3 status:', logoRes.status);
    }
  }

  // Build unique download queue: remotePath -> { destRel, width }
  const tasksMap = new Map();

  for (const col of Object.values(collections)) {
    if (!col.banner_image) continue;
    const slug = safeSlug(col.slug || col.title);
    const destRel = `assets/images/products/simpolo/collections/${slug}.webp`;
    if (!tasksMap.has(col.banner_image)) {
      tasksMap.set(col.banner_image, { remote: col.banner_image, destRel, maxDim: 1200 });
    }
  }

  for (const tile of Object.values(tiles)) {
    const slug = safeSlug(tile.slug || tile.product_name);
    const picked = pickTileImages(tile);
    picked.forEach((p, idx) => {
      const suffix = idx === 0 ? '' : `-${idx + 1}`;
      const destRel = `assets/images/products/simpolo/tiles/${slug}${suffix}.webp`;
      if (!tasksMap.has(p.remote)) {
        tasksMap.set(p.remote, { remote: p.remote, destRel, maxDim: 800 });
      }
    });
  }

  for (const item of Object.values(bathware)) {
    const slug = safeSlug(item.slug || item.product_name);
    const picked = pickBathwareImages(item);
    picked.forEach((p, idx) => {
      const suffix = idx === 0 ? '' : `-${idx + 1}`;
      const destRel = `assets/images/products/simpolo/bathware/${slug}${suffix}.webp`;
      if (!tasksMap.has(p.remote)) {
        tasksMap.set(p.remote, { remote: p.remote, destRel, maxDim: 800 });
      }
    });
  }

  const tasks = [...tasksMap.values()];
  console.log('Total unique images to process:', tasks.length);

  const manifestFile = path.join(STAGING, 'image_manifest.json');
  const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};

  let idx = 0;
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;
  const failures = [];

  async function worker() {
    while (idx < tasks.length) {
      const i = idx++;
      const t = tasks[i];
      const absDest = path.join(ROOT, t.destRel);
      if (manifest[t.remote] && fs.existsSync(absDest)) {
        skipped++;
        continue;
      }
      if (fs.existsSync(absDest)) {
        manifest[t.remote] = t.destRel;
        skipped++;
        continue;
      }
      try {
        const url = encodeRemotePath(t.remote);
        const res = await fetchBuffer(url);
        if (res.status === 200 && res.buffer) {
          await sharp(res.buffer)
            .resize({ width: t.maxDim, height: t.maxDim, fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 80 })
            .toFile(absDest);
          manifest[t.remote] = t.destRel;
          downloaded++;
        } else {
          failed++;
          failures.push({ remote: t.remote, status: res.status });
        }
      } catch (err) {
        failed++;
        failures.push({ remote: t.remote, error: err.message });
      }
      const totalDone = downloaded + skipped + failed;
      if (totalDone % 150 === 0 || totalDone === tasks.length) {
        fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
        console.log(`Progress: ${totalDone}/${tasks.length} | Downloaded: ${downloaded} | Skipped: ${skipped} | Failed: ${failed}`);
      }
    }
  }

  const workers = Array.from({ length: 10 }, () => worker());
  await Promise.all(workers);

  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
  fs.writeFileSync(path.join(STAGING, 'image_failures.json'), JSON.stringify(failures, null, 2));
  console.log(`Complete! Downloaded: ${downloaded}, Skipped: ${skipped}, Failed: ${failed}`);
}

main().catch(err => { console.error(err); process.exit(1); });
