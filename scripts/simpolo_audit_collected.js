const fs = require('fs');
const path = require('path');

const STAGING = path.join(__dirname, 'simpolo-staging');
const collections = JSON.parse(fs.readFileSync(path.join(STAGING, 'collected_collections.json'), 'utf8'));
const tiles = JSON.parse(fs.readFileSync(path.join(STAGING, 'collected_tiles.json'), 'utf8'));
const bathware = JSON.parse(fs.readFileSync(path.join(STAGING, 'collected_bathware.json'), 'utf8'));
const failures = JSON.parse(fs.readFileSync(path.join(STAGING, 'collection_failures.json'), 'utf8'));

const tileVals = Object.values(tiles);
const bathVals = Object.values(bathware);
const colVals = Object.values(collections);

const tilesWithGallery = tileVals.filter(t => t.gallery && t.gallery.length > 0);
const tilesWithoutGallery = tileVals.filter(t => !t.gallery || t.gallery.length === 0);
const bathWithImages = bathVals.filter(b => b.images && b.images.length > 0);
const bathWithoutImages = bathVals.filter(b => !b.images || b.images.length === 0);

const uniqueTileImgs = new Set();
tileVals.forEach(t => (t.gallery || []).slice(0, 3).forEach(img => uniqueTileImgs.add(img)));
const uniqueBathImgs = new Set();
bathVals.forEach(b => (b.images || []).slice(0, 3).forEach(img => uniqueBathImgs.add(img)));
const uniqueColImgs = new Set();
colVals.forEach(c => { if (c.banner_image) uniqueColImgs.add(c.banner_image); });

console.log('Collections:', colVals.length);
console.log('Tiles:', tileVals.length, '| With gallery:', tilesWithGallery.length, '| Without:', tilesWithoutGallery.length);
console.log('Bathware:', bathVals.length, '| With images:', bathWithImages.length, '| Without:', bathWithoutImages.length);
console.log('Unique images (up to 3/product): Tiles=', uniqueTileImgs.size, 'Bathware=', uniqueBathImgs.size, 'Collections=', uniqueColImgs.size);
console.log('Failures:', failures.length, failures.slice(0, 10));

// Check unique collection names in tiles
const colNames = new Set(tileVals.map(t => t.collection_name).filter(Boolean));
console.log('Unique tile collection_name count:', colNames.size);
// Check unique bathware categories
const bathCats = new Set(bathVals.map(b => b.category || b.types).filter(Boolean));
console.log('Unique bathware categories:', [...bathCats]);
