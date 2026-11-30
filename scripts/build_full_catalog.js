const fs = require('fs');
const path = require('path');

const products = [];

// Helper to push product
function addProduct(p) {
  products.push(p);
}

// ============================================================================
// 1. TILES & WALL TILES (Minimum 40 products)
// ============================================================================
const tileSubcats = [
  'Floor Tiles', 'Wall Tiles', 'Vitrified Tiles', 'Marble Finish Tiles',
  'Wooden Finish Tiles', 'Bathroom Tiles', 'Kitchen Tiles', 'Outdoor Tiles',
  'Parking Tiles', 'Digital Elevation Tiles'
];

const tileSizes = ['300x300mm', '300x450mm', '300x600mm', '600x600mm', '600x1200mm', '800x800mm', '800x1600mm', '1200x1200mm'];

const tileItems = [
  // Simpolo Collection (10 items)
  { id: 'tile-01', name: 'Simpolo Carrara White Glazed Vitrified Tiles (600x1200mm)', brand: 'Simpolo', sub: 'Floor Tiles', size: '600x1200mm', finish: 'High Gloss / Polished', img: 'assets/images/products/tiles/tile-carrara-white.webp', price: 85, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-02', name: 'Simpolo Calacatta Gold Luxury Vitrified Tiles (800x1600mm)', brand: 'Simpolo', sub: 'Floor Tiles', size: '800x1600mm', finish: 'Polished Vitrified', img: 'assets/images/products/tiles/tile-calacatta-gold.webp', price: 110, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-03', name: 'Simpolo Basaltino Grigio Matte Vitrified Tiles (600x600mm)', brand: 'Simpolo', sub: 'Floor Tiles', size: '600x600mm', finish: 'Matte', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 72, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-04', name: 'Simpolo Statuario Supremo Glazed Porcelain (1200x1200mm)', brand: 'Simpolo', sub: 'Floor Tiles', size: '1200x1200mm', finish: 'Glossy', img: 'assets/images/products/tiles/tile-carrara-white.webp', price: 135, unit: 'Sq. Ft.', min: 80 },
  { id: 'tile-05', name: 'Simpolo Timberland Teak Wooden Planks (200x1200mm)', brand: 'Simpolo', sub: 'Wooden Finish Tiles', size: '600x1200mm', finish: 'Natural Matte Wood', img: 'assets/images/products/tiles/tile-wooden-plank-teak.webp', price: 88, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-06', name: 'Simpolo Nero Marquina Black Vitrified Slab (800x1600mm)', brand: 'Simpolo', sub: 'Floor Tiles', size: '800x1600mm', finish: 'Mirror Gloss', img: 'assets/images/products/tiles/tile-nero-black-marble.webp', price: 118, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-07', name: 'Simpolo Royal Onyx Translucent Vitrified Tiles (600x1200mm)', brand: 'Simpolo', sub: 'Floor Tiles', size: '600x1200mm', finish: 'High Gloss Onyx', img: 'assets/images/products/tiles/tile-calacatta-gold.webp', price: 95, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-08', name: 'Simpolo Concrete Smoke Industrial Matte Floor Tiles (600x600mm)', brand: 'Simpolo', sub: 'Floor Tiles', size: '600x600mm', finish: 'Matte Rustic', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 68, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-09', name: 'Simpolo Travertino Beige Wall & Floor Tiles (300x600mm)', brand: 'Simpolo', sub: 'Wall Tiles', size: '300x600mm', finish: 'Satin Matte', img: 'assets/images/products/tiles/tile-calacatta-gold.webp', price: 64, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-10', name: 'Simpolo Venato Bianco Glossy Bathroom Wall Tiles (300x450mm)', brand: 'Simpolo', sub: 'Bathroom Tiles', size: '300x450mm', finish: 'Glossy', img: 'assets/images/products/tiles/tile-carrara-white.webp', price: 54, unit: 'Sq. Ft.', min: 150 },

  // General Tiles Collection (32 additional items = 42 total)
  { id: 'tile-11', name: 'White Beveled Metro Subway Wall Tiles (100x300mm)', brand: 'Sahu Traders Verified', sub: 'Kitchen Tiles', size: '300x300mm', finish: 'Beveled Glossy', img: 'assets/images/products/tiles/tile-subway-white-beveled.webp', price: 58, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-12', name: 'Moroccan Handcrafted Floral Ceramic Tiles (300x300mm)', brand: 'Sahu Traders Verified', sub: 'Kitchen Tiles', size: '300x300mm', finish: 'Matte Pattern', img: 'assets/images/products/tiles/tile-moroccan-pattern.webp', price: 78, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-13', name: 'Heavy Duty Checkered Anti-Skid Parking Paver Tiles (300x300mm)', brand: 'Sahu Traders Verified', sub: 'Parking Tiles', size: '300x300mm', finish: 'Rough Anti-Skid', img: 'assets/images/products/tiles/tile-parking-heavy-duty.webp', price: 46, unit: 'Sq. Ft.', min: 200 },
  { id: 'tile-14', name: 'Spanish Oak Natural Wood Finish Ceramic Floor Tiles (200x1000mm)', brand: 'Sahu Traders Verified', sub: 'Wooden Finish Tiles', size: '600x600mm', finish: 'Textured Wood', img: 'assets/images/products/tiles/tile-wooden-plank-teak.webp', price: 74, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-15', name: 'Black Galaxy Granite Finish Double Charge Vitrified (600x600mm)', brand: 'Sahu Traders Verified', sub: 'Vitrified Tiles', size: '600x600mm', finish: 'Polished Vitrified', img: 'assets/images/products/tiles/tile-nero-black-marble.webp', price: 68, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-16', name: 'Crema Marfil Polished Vitrified Floor Tiles (800x800mm)', brand: 'Sahu Traders Verified', sub: 'Floor Tiles', size: '800x800mm', finish: 'High Gloss', img: 'assets/images/products/tiles/tile-calacatta-gold.webp', price: 82, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-17', name: 'Anti-Skid Matte Bathroom Floor Tiles (300x300mm)', brand: 'Sahu Traders Verified', sub: 'Bathroom Tiles', size: '300x300mm', finish: 'Anti-Skid Matte', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 48, unit: 'Sq. Ft.', min: 150 },
  { id: 'tile-18', name: 'Aqua Blue Mosaic Highlighter Wall Tiles (300x450mm)', brand: 'Sahu Traders Verified', sub: 'Bathroom Tiles', size: '300x450mm', finish: 'Glossy Glaze', img: 'assets/images/products/tiles/tile-moroccan-pattern.webp', price: 56, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-19', name: 'Rustic Stone Cladding 3D Exterior Elevation Tiles (300x600mm)', brand: 'Sahu Traders Verified', sub: 'Digital Elevation Tiles', size: '300x600mm', finish: '3D Rough Stone', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 68, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-20', name: 'Italian Statuario Polished Glazed Vitrified Tiles (600x1200mm)', brand: 'Sahu Traders Verified', sub: 'Marble Finish Tiles', size: '600x1200mm', finish: 'Polished Glazed', img: 'assets/images/products/tiles/tile-carrara-white.webp', price: 86, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-21', name: 'Classic Travertine Beige Floor Vitrified Tiles (600x600mm)', brand: 'Sahu Traders Verified', sub: 'Floor Tiles', size: '600x600mm', finish: 'Satin Gloss', img: 'assets/images/products/tiles/tile-calacatta-gold.webp', price: 65, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-22', name: 'Walnut Dark Wood Strip Porcelain Floor Tiles (600x1200mm)', brand: 'Sahu Traders Verified', sub: 'Wooden Finish Tiles', size: '600x1200mm', finish: 'Matte Wood Grain', img: 'assets/images/products/tiles/tile-wooden-plank-teak.webp', price: 82, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-23', name: 'Armani Grey Marble Texture Living Room Tiles (800x1600mm)', brand: 'Sahu Traders Verified', sub: 'Marble Finish Tiles', size: '800x1600mm', finish: 'High Gloss', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 112, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-24', name: 'Terracotta Anti-Heat Cooling Roof Terrace Tiles (300x300mm)', brand: 'Sahu Traders Verified', sub: 'Outdoor Tiles', size: '300x300mm', finish: 'Natural Terracotta', img: 'assets/images/products/tiles/tile-parking-heavy-duty.webp', price: 52, unit: 'Sq. Ft.', min: 200 },
  { id: 'tile-25', name: 'Digital Geometric Pattern Kitchen Highlighter Tiles (300x450mm)', brand: 'Sahu Traders Verified', sub: 'Kitchen Tiles', size: '300x450mm', finish: 'Glossy', img: 'assets/images/products/tiles/tile-moroccan-pattern.webp', price: 54, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-26', name: 'Double Charge Heavy Footfall Commercial Vitrified (600x600mm)', brand: 'Sahu Traders Verified', sub: 'Vitrified Tiles', size: '600x600mm', finish: 'Polished Vitrified', img: 'assets/images/products/tiles/tile-carrara-white.webp', price: 62, unit: 'Sq. Ft.', min: 150 },
  { id: 'tile-27', name: 'Grey Slate Textured Non-Slip Balcony Tiles (400x400mm)', brand: 'Sahu Traders Verified', sub: 'Outdoor Tiles', size: '300x300mm', finish: 'Textured Slate', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 50, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-28', name: 'White Carrara Hexagonal Mosaic Wall Tiles (300x300mm)', brand: 'Sahu Traders Verified', sub: 'Wall Tiles', size: '300x300mm', finish: 'Polished', img: 'assets/images/products/tiles/tile-subway-white-beveled.webp', price: 85, unit: 'Sq. Ft.', min: 80 },
  { id: 'tile-29', name: 'Industrial Flamed Granite Look Heavy Duty Tiles (600x600mm)', brand: 'Sahu Traders Verified', sub: 'Floor Tiles', size: '600x600mm', finish: 'Flamed Matte', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 72, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-30', name: 'Beige Botticino Polished Floor Tiles (800x800mm)', brand: 'Sahu Traders Verified', sub: 'Floor Tiles', size: '800x800mm', finish: 'Mirror Polished', img: 'assets/images/products/tiles/tile-calacatta-gold.webp', price: 88, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-31', name: 'Linear Wooden Slat Accent Wall Cladding (300x600mm)', brand: 'Sahu Traders Verified', sub: 'Wall Tiles', size: '300x600mm', finish: '3D Embossed', img: 'assets/images/products/tiles/tile-wooden-plank-teak.webp', price: 66, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-32', name: 'Full Body Heavy Duty Vitrified Floor Tiles (600x600mm)', brand: 'Sahu Traders Verified', sub: 'Vitrified Tiles', size: '600x600mm', finish: 'Matt Full Body', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 84, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-33', name: 'Emerald Green Subway Ceramic Kitchen Tiles (75x300mm)', brand: 'Sahu Traders Verified', sub: 'Kitchen Tiles', size: '300x300mm', finish: 'Glossy Beveled', img: 'assets/images/products/tiles/tile-subway-white-beveled.webp', price: 68, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-34', name: 'Rustic Terracotta Brick Wall Facing Tiles (240x60mm)', brand: 'Sahu Traders Verified', sub: 'Digital Elevation Tiles', size: '300x300mm', finish: 'Rustic Clay', img: 'assets/images/products/tiles/tile-parking-heavy-duty.webp', price: 62, unit: 'Sq. Ft.', min: 150 },
  { id: 'tile-35', name: 'Super White Anti-Bacterial Hospital Grade Tiles (600x600mm)', brand: 'Sahu Traders Verified', sub: 'Floor Tiles', size: '600x600mm', finish: 'Polished Nano Glaze', img: 'assets/images/products/tiles/tile-carrara-white.webp', price: 64, unit: 'Sq. Ft.', min: 150 },
  { id: 'tile-36', name: 'Grey Travertine Bathroom Wall Ceramic Tiles (300x600mm)', brand: 'Sahu Traders Verified', sub: 'Bathroom Tiles', size: '300x600mm', finish: 'Satin', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 52, unit: 'Sq. Ft.', min: 120 },
  { id: 'tile-37', name: 'Staircase Step & Riser Bullnose Vitrified Tiles (1200x300mm)', brand: 'Sahu Traders Verified', sub: 'Floor Tiles', size: '600x1200mm', finish: 'Grooved Anti-Skid', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 95, unit: 'Sq. Ft.', min: 60 },
  { id: 'tile-38', name: 'Nero Portoro Gold Vein Luxury Floor Slabs (800x1600mm)', brand: 'Sahu Traders Verified', sub: 'Marble Finish Tiles', size: '800x1600mm', finish: 'Mirror Polished', img: 'assets/images/products/tiles/tile-nero-black-marble.webp', price: 125, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-39', name: 'Beige Pebble Texture Outdoor Garden Pathway Tiles (400x400mm)', brand: 'Sahu Traders Verified', sub: 'Outdoor Tiles', size: '300x300mm', finish: 'Rough Pebble', img: 'assets/images/products/tiles/tile-parking-heavy-duty.webp', price: 49, unit: 'Sq. Ft.', min: 150 },
  { id: 'tile-40', name: 'Monochrome Moroccan Geometric Border Tiles (200x200mm)', brand: 'Sahu Traders Verified', sub: 'Wall Tiles', size: '300x300mm', finish: 'Matte Ceramic', img: 'assets/images/products/tiles/tile-moroccan-pattern.webp', price: 70, unit: 'Sq. Ft.', min: 100 },
  { id: 'tile-41', name: 'Concrete Grey Matte Vitrified Large Slab (1200x1200mm)', brand: 'Sahu Traders Verified', sub: 'Vitrified Tiles', size: '1200x1200mm', finish: 'Matte Industrial', img: 'assets/images/products/tiles/tile-grey-granite-finish.webp', price: 115, unit: 'Sq. Ft.', min: 80 },
  { id: 'tile-42', name: 'Polished Onice Verde Onyx Marble Tile (600x1200mm)', brand: 'Sahu Traders Verified', sub: 'Marble Finish Tiles', size: '600x1200mm', finish: 'High Gloss Onyx', img: 'assets/images/products/tiles/tile-calacatta-gold.webp', price: 98, unit: 'Sq. Ft.', min: 100 }
];

tileItems.forEach(t => {
  addProduct({
    id: t.id,
    name: t.name,
    category: 'Tiles & Wall Tiles',
    categorySlug: 'tiles',
    subcategory: t.sub,
    brand: t.brand,
    description: `High durability ${t.name} engineered for superior residential and commercial architectural installations with stain and water resistance.`,
    specifications: {
      'Tile Size': t.size,
      'Surface Finish': t.finish,
      'Material': t.name.includes('Vitrified') ? 'Vitrified' : 'Ceramic',
      'Thickness': '9 mm',
      'Usage': t.sub
    },
    image: t.img,
    images: [t.img],
    price: t.price,
    unit: t.unit,
    minimumQuantity: t.min,
    featured: t.id.startsWith('tile-01') || t.id.startsWith('tile-02'),
    priceVerificationStatus: 'indicative',
    searchKeywords: ['tiles', 'tile', 'marbal', 'vitrified', 'floor', 'wall', 'simpolo', t.sub.toLowerCase()]
  });
});

// ============================================================================
// 2. CEMENT (Minimum 10 products)
// ============================================================================
const cementItems = [
  { id: 'cement-01', name: 'UltraTech Super Portland Pozzolana Cement (PPC 50kg)', sub: 'PPC Cement', price: 390, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-02', name: 'ACC Gold Water Shield Waterproof Cement (50kg Bag)', sub: 'PPC Cement', price: 410, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-03', name: 'Dalmia DSP High-Performance Foundation Cement (50kg)', sub: 'PPC Cement', price: 395, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-04', name: 'Ordinary Portland Cement (OPC 53 Grade, 50kg Bag)', sub: 'OPC Cement', price: 415, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-05', name: 'Ordinary Portland Cement (OPC 43 Grade, 50kg Bag)', sub: 'OPC Cement', price: 385, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-06', name: 'Ordinary Portland Cement (OPC 33 Grade, 50kg Bag)', sub: 'OPC Cement', price: 365, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-07', name: 'Portland Slag Cement (PSC High Slag Durability, 50kg)', sub: 'PSC Cement', price: 375, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-08', name: 'Birla White Wall Seal White Cement (25kg Bag)', sub: 'White Cement', price: 550, img: 'assets/images/products/cement/cement-white-bag.webp' },
  { id: 'cement-09', name: 'Rapid Hardening Fast Setting Cement (50kg Bag)', sub: 'Specialty Cement', price: 460, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-10', name: 'Composite High-Performance Eco Cement (50kg Bag)', sub: 'Composite Cement', price: 370, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-11', name: 'Masonry Mortar Cement (Plastering Specialized, 50kg)', sub: 'Specialty Cement', price: 350, img: 'assets/images/products/cement/cement-opc-53-bag.webp' },
  { id: 'cement-12', name: 'Low Heat Mass Concrete Dam Cement (50kg Bag)', sub: 'Specialty Cement', price: 430, img: 'assets/images/products/cement/cement-opc-53-bag.webp' }
];

cementItems.forEach(c => {
  addProduct({
    id: c.id,
    name: c.name,
    category: 'Cement',
    categorySlug: 'cement',
    subcategory: c.sub,
    brand: 'Sahu Traders Verified',
    description: `${c.name} delivers optimal compressive strength, weather protection, and crack resistance for site construction in Bihar.`,
    specifications: { 'Packaging': '50 kg Bag', 'Type': c.sub, 'Setting Time': 'Initial 30m, Final 600m', 'Standards': 'IS 269 / IS 1489 Compliant' },
    image: c.img,
    images: [c.img],
    price: c.price,
    unit: 'Bag',
    minimumQuantity: 20,
    featured: c.id === 'cement-01' || c.id === 'cement-04',
    priceVerificationStatus: 'indicative',
    searchKeywords: ['cement', 'simant', 'ultratech', 'acc', 'dalmia', 'opc', 'ppc', 'white cement', 'chuna']
  });
});

// ============================================================================
// 3. SAND (BALU) (Minimum 8 products)
// ============================================================================
const sandItems = [
  { id: 'sand-01', name: 'Natural Coarse River Sand (Red Sone Sand for RCC Slab Casting)', sub: 'Coarse Sand', price: 65, img: 'assets/images/products/sand/sand-coarse-m-sand.webp', unit: 'CFT', min: 200 },
  { id: 'sand-02', name: 'Fine Gangetic River Sand (Yellow Plastering Balu)', sub: 'Fine Sand', price: 48, img: 'assets/images/products/sand/sand-river-fine.webp', unit: 'CFT', min: 200 },
  { id: 'sand-03', name: 'Manufactured M-Sand for High Strength Concrete Casting', sub: 'M-Sand', price: 52, img: 'assets/images/products/sand/sand-coarse-m-sand.webp', unit: 'CFT', min: 200 },
  { id: 'sand-04', name: 'Plastering P-Sand (Double Washed Silt-Free Masonry Sand)', sub: 'Plastering Sand', price: 54, img: 'assets/images/products/sand/sand-river-fine.webp', unit: 'CFT', min: 200 },
  { id: 'sand-05', name: 'Washed Silica River Sand for Brick Masonry & Mortar', sub: 'Medium Sand', price: 50, img: 'assets/images/products/sand/sand-river-fine.webp', unit: 'CFT', min: 200 },
  { id: 'sand-06', name: 'Medium Grade Ganga Bed Sand for Flooring Sub-Base', sub: 'Medium Sand', price: 46, img: 'assets/images/products/sand/sand-river-fine.webp', unit: 'CFT', min: 250 },
  { id: 'sand-07', name: 'Foundation Plinth Filling Sand (Fine Silt Sand)', sub: 'Filling Sand', price: 28, img: 'assets/images/products/sand/sand-river-fine.webp', unit: 'CFT', min: 500 },
  { id: 'sand-08', name: 'Bulk Truck Tipper Sone River Sand Load (400 CFT Full Load)', sub: 'Bulk Truck Load', price: 24500, img: 'assets/images/products/sand/sand-coarse-m-sand.webp', unit: 'Bundle', min: 1 },
  { id: 'sand-09', name: 'Ready-Mix Screened Clean Concrete Sand', sub: 'Coarse Sand', price: 58, img: 'assets/images/products/sand/sand-coarse-m-sand.webp', unit: 'CFT', min: 200 }
];

sandItems.forEach(s => {
  addProduct({
    id: s.id,
    name: s.name,
    category: 'Sand (Balu)',
    categorySlug: 'sand',
    subcategory: s.sub,
    brand: 'Sahu Traders Verified',
    description: `High purity ${s.name} screened for optimal grain size distribution, low silt content (<3%), and structural bonding.`,
    specifications: { 'Silt Content': '< 3%', 'Fineness Modulus': s.sub.includes('Coarse') ? '2.8 - 3.2' : '1.5 - 2.0', 'Supply Mode': 'Bulk Tipper Truck / CFT Delivery' },
    image: s.img,
    images: [s.img],
    price: s.price,
    unit: s.unit,
    minimumQuantity: s.min,
    featured: s.id === 'sand-01' || s.id === 'sand-02',
    priceVerificationStatus: 'indicative',
    searchKeywords: ['balu', 'sand', 'sone sand', 'ganga balu', 'm-sand', 'plaster balu', 'mortar', 'fine sand']
  });
});

// ============================================================================
// 4. AGGREGATE (GITTI) (Minimum 10 products)
// ============================================================================
const aggItems = [
  { id: 'agg-01', name: '20mm Crushed Black Trap Stone Aggregate (Standard RCC Casting)', sub: '20mm Aggregate', price: 58, img: 'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp', unit: 'CFT', min: 200 },
  { id: 'agg-02', name: '10mm Graded Concrete Chips (Beam & Column Structural Mix)', sub: '10mm Aggregate', price: 62, img: 'assets/images/products/aggregate/aggregate-10mm-crushed.webp', unit: 'CFT', min: 200 },
  { id: 'agg-03', name: '6mm Zero-Size Stone Dust & Pea Gravel (Flooring Base)', sub: '6mm Aggregate', price: 44, img: 'assets/images/products/aggregate/aggregate-10mm-crushed.webp', unit: 'CFT', min: 250 },
  { id: 'agg-04', name: '12mm Blue Metal Crushed Stone Aggregate', sub: '12mm Aggregate', price: 60, img: 'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp', unit: 'CFT', min: 200 },
  { id: 'agg-05', name: '16mm Machine Crushed Concrete Aggregate', sub: '16mm Aggregate', price: 59, img: 'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp', unit: 'CFT', min: 200 },
  { id: 'agg-06', name: '25mm Heavy Concrete & Foundation Aggregate', sub: '25mm Aggregate', price: 56, img: 'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp', unit: 'CFT', min: 200 },
  { id: 'agg-07', name: '40mm Railway & Foundation Sub-Grade Stone Ballast', sub: '40mm Ballast', price: 48, img: 'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp', unit: 'CFT', min: 300 },
  { id: 'agg-08', name: '60mm Hand-Broken Heavy Soling Stone for Foundation Trench', sub: 'Soling Stone', price: 45, img: 'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp', unit: 'CFT', min: 300 },
  { id: 'agg-09', name: 'Crusher Run Stone Dust for Block Making & Paver Laying', sub: 'Stone Dust', price: 32, img: 'assets/images/products/aggregate/aggregate-10mm-crushed.webp', unit: 'CFT', min: 300 },
  { id: 'agg-10', name: 'Wet Mix Macadam (WMM) Graded Road Base Sub-Grade Metal', sub: 'Road Base WMM', price: 42, img: 'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp', unit: 'CFT', min: 400 },
  { id: 'agg-11', name: 'Bulk Truck Tipper 20mm Stone Aggregate (400 CFT Full Tipper)', sub: 'Bulk Truck Load', price: 23200, img: 'assets/images/products/aggregate/aggregate-20mm-blue-metal.webp', unit: 'Bundle', min: 1 }
];

aggItems.forEach(a => {
  addProduct({
    id: a.id,
    name: a.name,
    category: 'Aggregate (Gitti)',
    categorySlug: 'aggregate',
    subcategory: a.sub,
    brand: 'Sahu Traders Verified',
    description: `High hardness, angular machine-crushed ${a.name} providing interlocking matrix strength for RCC, foundations, and roads.`,
    specifications: { 'Impact Value': '< 18%', 'Crushing Strength': '> 150 MPa', 'Grading': 'IS 383 Compliant Angular Metal' },
    image: a.img,
    images: [a.img],
    price: a.price,
    unit: a.unit,
    minimumQuantity: a.min,
    featured: a.id === 'agg-01' || a.id === 'agg-02',
    priceVerificationStatus: 'indicative',
    searchKeywords: ['gitti', 'aggregate', 'gravel', 'stone chips', '20mm gitti', '10mm gitti', 'stone dust', 'chipi', 'ballast']
  });
});

// ============================================================================
// 5. BRICKS & BLOCKS (Minimum 15 products)
// ============================================================================
const brickItems = [
  { id: 'brick-01', name: 'First Class Red Clay Kiln Bricks (No. 1 Lal Eent)', sub: 'Red Clay Bricks', price: 11, img: 'assets/images/products/bricks/brick-red-clay-first-class.webp', unit: 'Piece', min: 1000 },
  { id: 'brick-02', name: 'Second Class Foundation Red Bricks (Doem Eent)', sub: 'Red Clay Bricks', price: 9, img: 'assets/images/products/bricks/brick-red-clay-first-class.webp', unit: 'Piece', min: 1000 },
  { id: 'brick-03', name: 'Machine-Molded Fly Ash Cement Bricks (High Uniformity)', sub: 'Fly Ash Bricks', price: 7.5, img: 'assets/images/products/bricks/brick-fly-ash-machine.webp', unit: 'Piece', min: 1000 },
  { id: 'brick-04', name: 'Autoclaved Aerated Concrete (AAC) Lightweight Blocks (600x200x100mm)', sub: 'AAC Blocks', price: 58, img: 'assets/images/products/bricks/block-aac-lightweight.webp', unit: 'Piece', min: 100 },
  { id: 'brick-05', name: 'AAC Lightweight Wall Blocks (600x200x150mm / 6-inch)', sub: 'AAC Blocks', price: 78, img: 'assets/images/products/bricks/block-aac-lightweight.webp', unit: 'Piece', min: 80 },
  { id: 'brick-06', name: 'AAC Lightweight Load-Bearing Blocks (600x200x200mm / 8-inch)', sub: 'AAC Blocks', price: 98, img: 'assets/images/products/bricks/block-aac-lightweight.webp', unit: 'Piece', min: 60 },
  { id: 'brick-07', name: 'Solid Heavy Concrete Blocks (400x200x200mm / 8-inch)', sub: 'Concrete Blocks', price: 42, img: 'assets/images/products/bricks/block-aac-lightweight.webp', unit: 'Piece', min: 150 },
  { id: 'brick-08', name: 'Hollow Acoustic Partition Concrete Blocks (400x200x150mm)', sub: 'Concrete Blocks', price: 36, img: 'assets/images/products/bricks/block-aac-lightweight.webp', unit: 'Piece', min: 150 },
  { id: 'brick-09', name: 'Cellular Lightweight Concrete (CLC) Eco Partition Blocks', sub: 'CLC Blocks', price: 52, img: 'assets/images/products/bricks/block-aac-lightweight.webp', unit: 'Piece', min: 100 },
  { id: 'brick-10', name: 'Terracotta Exposed Wire-Cut Facing Bricks (Architectural)', sub: 'Facing Bricks', price: 18, img: 'assets/images/products/bricks/brick-red-clay-first-class.webp', unit: 'Piece', min: 500 },
  { id: 'brick-11', name: 'Perforated Multi-Hole Thermal Insulation Bricks', sub: 'Specialty Bricks', price: 16, img: 'assets/images/products/bricks/brick-red-clay-first-class.webp', unit: 'Piece', min: 500 },
  { id: 'brick-12', name: 'Interlocking Soil Compressed Soil Blocks (Hydraulic Pressed)', sub: 'Specialty Bricks', price: 14, img: 'assets/images/products/bricks/brick-fly-ash-machine.webp', unit: 'Piece', min: 500 },
  { id: 'brick-13', name: 'Heavy Duty Zig-Zag Interlocking Paver Blocks (60mm Red/Yellow)', sub: 'Paver Blocks', price: 22, img: 'assets/images/products/bricks/paver-block-zigzag.webp', unit: 'Piece', min: 300 },
  { id: 'brick-14', name: 'I-Shape Industrial Heavy Traffic Paver Blocks (80mm Concrete)', sub: 'Paver Blocks', price: 26, img: 'assets/images/products/bricks/paver-block-zigzag.webp', unit: 'Piece', min: 300 },
  { id: 'brick-15', name: 'Rectangular Cobblestone Finish Driveway Pavers (60mm)', sub: 'Paver Blocks', price: 24, img: 'assets/images/products/bricks/paver-block-zigzag.webp', unit: 'Piece', min: 300 },
  { id: 'brick-16', name: 'Bulk Red Clay Kiln Bricks Tractor Trolley (1,500 Bricks Load)', sub: 'Bulk Truck Load', price: 16500, img: 'assets/images/products/bricks/brick-red-clay-first-class.webp', unit: 'Bundle', min: 1 }
];

brickItems.forEach(b => {
  addProduct({
    id: b.id,
    name: b.name,
    category: 'Bricks & Blocks',
    categorySlug: 'bricks',
    subcategory: b.sub,
    brand: 'Sahu Traders Verified',
    description: `High compressive strength ${b.name} with sharp edges, uniform burning, and high load-bearing capacity for construction.`,
    specifications: { 'Compressive Strength': b.name.includes('First Class') ? '> 10 MPa' : '> 7.5 MPa', 'Water Absorption': '< 15%', 'Standard Dimensions': 'Standard 9x4.25x2.75 inch' },
    image: b.img,
    images: [b.img],
    price: b.price,
    unit: b.unit,
    minimumQuantity: b.min,
    featured: b.id === 'brick-01' || b.id === 'brick-04',
    priceVerificationStatus: 'indicative',
    searchKeywords: ['eent', 'brick', 'red brick', 'aac block', 'fly ash', 'paver block', 'interlocking', 'hollow block', 'lal eent']
  });
});

// ============================================================================
// 6. STEEL & TMT REBARS (Minimum 20 products)
// ============================================================================
const steelItems = [
  { id: 'steel-01', name: '8mm Fe 500D High Ductility TMT Rebar (Slab Reinforcement)', sub: 'TMT Rebar', price: 68, unit: 'Kg', min: 100 },
  { id: 'steel-02', name: '10mm Fe 500D High Strength TMT Rebar (Slab & Beam)', sub: 'TMT Rebar', price: 67, unit: 'Kg', min: 100 },
  { id: 'steel-03', name: '12mm Fe 500D Heavy Column & Beam TMT Rebar', sub: 'TMT Rebar', price: 66, unit: 'Kg', min: 100 },
  { id: 'steel-04', name: '16mm Fe 500D Heavy Foundation & Column TMT Rebar', sub: 'TMT Rebar', price: 66, unit: 'Kg', min: 100 },
  { id: 'steel-05', name: '20mm Fe 550D Heavy Structural TMT Rebar (Multi-Story G+4)', sub: 'TMT Rebar', price: 68, unit: 'Kg', min: 150 },
  { id: 'steel-06', name: '25mm Fe 550D Industrial Heavy Rebar', sub: 'TMT Rebar', price: 69, unit: 'Kg', min: 200 },
  { id: 'steel-07', name: '6mm Fe 500D Ring & Stirrup Binding Rebar', sub: 'TMT Rebar', price: 72, unit: 'Kg', min: 50 },
  { id: 'steel-08', name: '32mm Industrial Heavy Construction Rebar', sub: 'TMT Rebar', price: 70, unit: 'Kg', min: 250 },
  { id: 'steel-09', name: 'Fe 415 Grade Earthquake Resistant Rebar (12mm)', sub: 'TMT Rebar', price: 64, unit: 'Kg', min: 100 },
  { id: 'steel-10', name: 'Fe 500 Corrosion Resistant Thermo-Mechanically Treated Steel (10mm)', sub: 'TMT Rebar', price: 68, unit: 'Kg', min: 100 },
  { id: 'steel-11', name: 'Fe 550 Super Ductile High-Rise Construction Steel (16mm)', sub: 'TMT Rebar', price: 69, unit: 'Kg', min: 100 },
  { id: 'steel-12', name: 'GI Annealed Binding Wire (18 Gauge / 25kg Bundle)', sub: 'Binding Wire', price: 82, unit: 'Kg', min: 25 },
  { id: 'steel-13', name: 'Mild Steel (MS) Flat Bar (25x5mm for Window Grills & Gates)', sub: 'Structural Steel', price: 64, unit: 'Kg', min: 50 },
  { id: 'steel-14', name: 'Mild Steel (MS) Flat Bar (50x6mm Heavy Structural Strip)', sub: 'Structural Steel', price: 64, unit: 'Kg', min: 50 },
  { id: 'steel-15', name: 'Mild Steel (MS) Solid Square Bar (12x12mm for Railings)', sub: 'Structural Steel', price: 65, unit: 'Kg', min: 50 },
  { id: 'steel-16', name: 'Mild Steel (MS) Solid Round Bar (16mm Smooth Shaft)', sub: 'Structural Steel', price: 65, unit: 'Kg', min: 50 },
  { id: 'steel-17', name: 'Equal Angle Iron MS Angle (25x25x3mm Truss Section)', sub: 'Structural Steel', price: 66, unit: 'Kg', min: 50 },
  { id: 'steel-18', name: 'Heavy Structural Angle Iron (50x50x5mm)', sub: 'Structural Steel', price: 66, unit: 'Kg', min: 50 },
  { id: 'steel-19', name: 'Mild Steel C-Channel (75x40mm Shed Structure Section)', sub: 'Structural Steel', price: 67, unit: 'Kg', min: 60 },
  { id: 'steel-20', name: 'Welded Wire Mesh Steel Fabric (BRC Mesh 8x8 Gauge for Slab)', sub: 'Wire Mesh', price: 74, unit: 'Kg', min: 50 },
  { id: 'steel-21', name: 'Hollow Square Section ERW MS Steel Pipe (50x50x2mm)', sub: 'MS Pipe', price: 68, unit: 'Kg', min: 40 },
  { id: 'steel-22', name: 'Bulk Truck Load Fe 500D Mixed Diameter TMT Steel (10 Ton Load)', sub: 'Bulk Truck Load', price: 650000, unit: 'Ton', min: 1 }
];

steelItems.forEach(st => {
  const isWire = st.sub.includes('Wire');
  const isStruct = st.sub.includes('Structural') || st.sub.includes('Pipe') || st.sub.includes('Mesh');
  const img = isWire ? 'assets/images/products/steel/steel-binding-wire-coil.webp' : 
              (isStruct ? 'assets/images/products/steel/steel-ms-flat-angle.webp' : 'assets/images/products/steel/steel-tmt-rebar-ribbed.webp');

  addProduct({
    id: st.id,
    name: st.name,
    category: 'Steel & TMT Bar',
    categorySlug: 'steel',
    subcategory: st.sub,
    brand: 'Sahu Traders Verified',
    description: `Certified primary quality ${st.name} with consistent rib pattern, high elongation (>16%), and superior bendability for concrete bonding.`,
    specifications: { 'Yield Strength': '> 500 N/mm²', 'Elongation': '> 16%', 'Standard': 'IS 1786 Certified Primary Billet Steel' },
    image: img,
    images: [img],
    price: st.price,
    unit: st.unit,
    minimumQuantity: st.min,
    featured: st.id === 'steel-02' || st.id === 'steel-03',
    priceVerificationStatus: 'indicative',
    searchKeywords: ['sariya', 'tmt', 'steel', 'rebar', 'loha', 'chhad', 'binding wire', 'angle', 'flat bar', 'tata tiscon', 'jindal']
  });
});

// ============================================================================
// 7. PLUMBING & SANITARY (Minimum 70 products)
// ============================================================================
const plumbItems = [
  // A. TAPS & FAUCETS (14 items)
  { id: 'plumb-01', name: 'Solid Brass Pillar Cock Chrome Tap (Quarter Turn)', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/pillar-cock-tap.webp', price: 650, unit: 'Piece' },
  { id: 'plumb-02', name: 'Long Body Brass Bib Cock with Wall Flange & Foam Flow', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/long-body-bib-cock.webp', price: 720, unit: 'Piece' },
  { id: 'plumb-03', name: 'Premium Single Lever Center-Hole Basin Mixer Tap', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/basin-mixer-single-lever.webp', price: 1850, unit: 'Piece' },
  { id: 'plumb-04', name: 'Wall Mixer with Overhead Shower Bend Pipe (3-in-1)', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/wall-mixer-shower.webp', price: 3450, unit: 'Piece' },
  { id: 'plumb-05', name: 'Quarter Turn Angle Cock Valve (Geyser & Cistern Connection)', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/angle-cock-valve.webp', price: 380, unit: 'Piece' },
  { id: 'plumb-06', name: 'Two-Way Bib Cock with Health Faucet Adapter Dual Spout', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/long-body-bib-cock.webp', price: 920, unit: 'Piece' },
  { id: 'plumb-07', name: 'Heavy Duty Health Faucet Spray with 1.2m SS Braided Hose', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/health-faucet-spray.webp', price: 580, unit: 'Piece' },
  { id: 'plumb-08', name: 'Table Mounted Swan Neck Kitchen Sink Cock Tap', sub: 'Kitchen Plumbing', img: 'assets/images/products/plumbing/taps/swan-neck-kitchen-tap.webp', price: 1150, unit: 'Piece' },
  { id: 'plumb-09', name: 'Wall Mounted Concealed Stop Cock Valve (15mm Heavy Brass)', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/angle-cock-valve.webp', price: 540, unit: 'Piece' },
  { id: 'plumb-10', name: 'Short Body Bib Cock for Washing Machine & Garden Utility', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/long-body-bib-cock.webp', price: 420, unit: 'Piece' },
  { id: 'plumb-11', name: 'Automatic Infrared Sensor Contactless Basin Tap', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/basin-mixer-single-lever.webp', price: 3800, unit: 'Piece' },
  { id: 'plumb-12', name: 'Sink Mixer with 360 Degree Swivel Spout (Table Mount)', sub: 'Kitchen Plumbing', img: 'assets/images/products/plumbing/taps/swan-neck-kitchen-tap.webp', price: 2200, unit: 'Piece' },
  { id: 'plumb-13', name: 'Double Handle Center-Set Basin Mixer Tap', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/basin-mixer-single-lever.webp', price: 1650, unit: 'Piece' },
  { id: 'plumb-14', name: 'Foot-Operated Sanitary Basin Tap (Commercial / Hospital)', sub: 'Bathroom Taps', img: 'assets/images/products/plumbing/taps/pillar-cock-tap.webp', price: 1950, unit: 'Piece' },

  // B. WASH BASINS (8 items)
  { id: 'plumb-15', name: 'Ceramic Wall Mounted Wash Basin (550x400mm Glazed White)', sub: 'Wash Basins', img: 'assets/images/products/plumbing/basins/ceramic-wash-basin-wall.webp', price: 1250, unit: 'Piece' },
  { id: 'plumb-16', name: 'Ceramic Pedestal Wash Basin Set (Full Floor-standing Pedestal)', sub: 'Wash Basins', img: 'assets/images/products/plumbing/basins/pedestal-wash-basin.webp', price: 2650, unit: 'Piece' },
  { id: 'plumb-17', name: 'Designer Oval Countertop Vessel Basin (Glazed Vitreous China)', sub: 'Wash Basins', img: 'assets/images/products/plumbing/basins/countertop-vessel-basin.webp', price: 2100, unit: 'Piece' },
  { id: 'plumb-18', name: 'Modern Rectangular Sleek Table-Top Basin (600x420mm)', sub: 'Wash Basins', img: 'assets/images/products/plumbing/basins/rectangular-counter-basin.webp', price: 2450, unit: 'Piece' },
  { id: 'plumb-19', name: 'Compact Corner Wash Basin for Small Powder Rooms (400x400mm)', sub: 'Wash Basins', img: 'assets/images/products/plumbing/basins/corner-wash-basin.webp', price: 950, unit: 'Piece' },
  { id: 'plumb-20', name: 'Art Ceramic Matte Black Vanity Countertop Basin', sub: 'Wash Basins', img: 'assets/images/products/plumbing/basins/countertop-vessel-basin.webp', price: 3200, unit: 'Piece' },
  { id: 'plumb-21', name: 'Under-Counter Seamless Undermount Ceramic Basin', sub: 'Wash Basins', img: 'assets/images/products/plumbing/basins/rectangular-counter-basin.webp', price: 1750, unit: 'Piece' },
  { id: 'plumb-22', name: 'Half Pedestal Wall Hung Sanitary Basin with Shroud', sub: 'Wash Basins', img: 'assets/images/products/plumbing/basins/pedestal-wash-basin.webp', price: 1950, unit: 'Piece' },

  // C. TOILETS & WC (10 items)
  { id: 'plumb-23', name: 'One-Piece Ceramic Western Commode S-Trap Syphonic Flush', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/western-commode-one-piece.webp', price: 6500, unit: 'Piece' },
  { id: 'plumb-24', name: 'Two-Piece European Water Closet (EWC with Ceramic Cistern)', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/western-commode-one-piece.webp', price: 4200, unit: 'Piece' },
  { id: 'plumb-25', name: 'Rimless Wall Hung Western WC with Hydraulic Soft-Close Seat', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/wall-hung-western-wc.webp', price: 7800, unit: 'Piece' },
  { id: 'plumb-26', name: 'Ceramic Indian Squatting Orissa Pan (20-inch White)', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/indian-squatting-pan.webp', price: 950, unit: 'Piece' },
  { id: 'plumb-27', name: 'Heavy Duty 23-inch Orissa Pan with Integrated Footrests', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/indian-squatting-pan.webp', price: 1150, unit: 'Piece' },
  { id: 'plumb-28', name: 'Dual Flush Water-Saving Plastic Cistern Tank (3L / 6L)', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/dual-flush-cistern.webp', price: 980, unit: 'Piece' },
  { id: 'plumb-29', name: 'Floor Mounted P-Trap Western Commode for Horizontal Outlets', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/western-commode-one-piece.webp', price: 3850, unit: 'Piece' },
  { id: 'plumb-30', name: 'Flat Back Ceramic Urinal with Integrated Spreader', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/ceramic-flat-urinal.webp', price: 1650, unit: 'Piece' },
  { id: 'plumb-31', name: 'Concealed In-Wall Toilet Flushing Tank with Dual Chrome Plate', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/dual-flush-cistern.webp', price: 4500, unit: 'Piece' },
  { id: 'plumb-32', name: 'Antibacterial Heavy Polypropylene Soft-Close Toilet Seat Cover', sub: 'Toilets & WC', img: 'assets/images/products/plumbing/toilets/western-commode-one-piece.webp', price: 650, unit: 'Piece' },

  // D. SHOWERS (8 items)
  { id: 'plumb-33', name: '8-inch Stainless Steel Ultra-Slim Overhead Rain Shower Head', sub: 'Showers', img: 'assets/images/products/plumbing/showers/overhead-rain-shower.webp', price: 1150, unit: 'Piece' },
  { id: 'plumb-34', name: '12-inch Luxury Square Ceiling-Mounted Rain Shower Head', sub: 'Showers', img: 'assets/images/products/plumbing/showers/overhead-rain-shower.webp', price: 2100, unit: 'Piece' },
  { id: 'plumb-35', name: 'Multi-Function Handheld Shower with 1.5m SS Interlock Hose', sub: 'Showers', img: 'assets/images/products/plumbing/showers/hand-shower-spray.webp', price: 780, unit: 'Piece' },
  { id: 'plumb-36', name: '18-inch Heavy Brass Shower Arm with Wall Flange', sub: 'Showers', img: 'assets/images/products/plumbing/showers/shower-arm-brass.webp', price: 480, unit: 'Piece' },
  { id: 'plumb-37', name: 'Concealed Single Lever Bath & Shower Diverter Body', sub: 'Showers', img: 'assets/images/products/plumbing/showers/diverter-shower-valve.webp', price: 2650, unit: 'Piece' },
  { id: 'plumb-38', name: 'Thermostatic Temperature Balancing Shower Mixer Valve', sub: 'Showers', img: 'assets/images/products/plumbing/showers/diverter-shower-valve.webp', price: 4800, unit: 'Piece' },
  { id: 'plumb-39', name: '4-inch Multi-Flow High Pressure Massage Overhead Shower', sub: 'Showers', img: 'assets/images/products/plumbing/showers/overhead-rain-shower.webp', price: 650, unit: 'Piece' },
  { id: 'plumb-40', name: 'Body Spray Hydro Massage Jet Nozzle Set (Chrome Brass)', sub: 'Showers', img: 'assets/images/products/plumbing/showers/hand-shower-spray.webp', price: 1450, unit: 'Piece' },

  // E. PIPES & FITTINGS (18 items)
  { id: 'plumb-41', name: 'Rigid PVC Drainage & Rainwater Pipe (110mm / 4-inch, 10ft Length)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/pipes/pvc-drainage-pipe.webp', price: 480, unit: 'Piece' },
  { id: 'plumb-42', name: 'CPVC Hot & Cold Water Distribution Pipe (25mm / 1-inch, SDR 11)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/pipes/cpvc-hot-water-pipe.webp', price: 340, unit: 'Piece' },
  { id: 'plumb-43', name: 'Lead-Free UPVC Plumbing Pressure Pipe (20mm / 3/4-inch, Class 1)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/pipes/upvc-plumbing-pipe.webp', price: 220, unit: 'Piece' },
  { id: 'plumb-44', name: 'SWR Drainage Pipe with Integrated Ring (75mm / 3-inch, 10ft)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/pipes/pvc-drainage-pipe.webp', price: 380, unit: 'Piece' },
  { id: 'plumb-45', name: 'Flexible Braided Connection Hose (450mm SS 304)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/pipes/flexible-connection-hose.webp', price: 140, unit: 'Piece' },
  { id: 'plumb-46', name: 'Heavy Galvanized Iron (GI) Threaded Pipe (25mm / 1-inch, Class B)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/pipes/galvanized-gi-pipe.webp', price: 580, unit: 'Piece' },
  { id: 'plumb-47', name: 'High-Density Polyethylene HDPE Water Pipe (32mm Coil)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/pipes/pvc-drainage-pipe.webp', price: 45, unit: 'Meter' },
  { id: 'plumb-48', name: '90 Degree Heavy PVC Drainage Pipe Elbow (110mm)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/pvc-pipe-elbow-90.webp', price: 85, unit: 'Piece' },
  { id: 'plumb-49', name: 'Equal PVC Pipe Tee Fitting (110mm / 4-inch)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/pvc-pipe-tee.webp', price: 125, unit: 'Piece' },
  { id: 'plumb-50', name: 'CPVC Straight Pipe Coupler Socket (25mm)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/pipe-coupler-socket.webp', price: 28, unit: 'Piece' },
  { id: 'plumb-51', name: 'Full Bore Brass Ball Valve (25mm / 1-inch Heavy)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/brass-ball-valve.webp', price: 420, unit: 'Piece' },
  { id: 'plumb-52', name: 'Heavy Gunmetal Gate Valve (32mm for Main Water Inflow)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/gate-valve-heavy.webp', price: 780, unit: 'Piece' },
  { id: 'plumb-53', name: 'Horizontal Brass Non-Return Valve (NRV Check Valve, 25mm)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/brass-ball-valve.webp', price: 390, unit: 'Piece' },
  { id: 'plumb-54', name: 'CPVC 90 Degree Brass Threaded Female Elbow (25mm x 1/2-inch)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/pvc-pipe-elbow-90.webp', price: 95, unit: 'Piece' },
  { id: 'plumb-55', name: 'Three-Piece Brass Threaded Pipe Union (25mm)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/pipe-coupler-socket.webp', price: 160, unit: 'Piece' },
  { id: 'plumb-56', name: 'PVC Solvent Welded End Cap (110mm)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/pipe-coupler-socket.webp', price: 45, unit: 'Piece' },
  { id: 'plumb-57', name: 'Long Radius 45 Degree PVC Pipe Bend (110mm)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/pvc-pipe-elbow-90.webp', price: 95, unit: 'Piece' },
  { id: 'plumb-58', name: 'Reducing Tee Fitting (110mm x 75mm PVC)', sub: 'Pipes & Fittings', img: 'assets/images/products/plumbing/fittings/pvc-pipe-tee.webp', price: 140, unit: 'Piece' },

  // F. WATER STORAGE & DRAINAGE (8 items)
  { id: 'plumb-59', name: '1000 Liter Triple Layer Antimicrobial Overhead Water Tank', sub: 'Water Tanks', img: 'assets/images/products/plumbing/tanks/overhead-water-tank-1000l.webp', price: 5800, unit: 'Piece' },
  { id: 'plumb-60', name: '500 Liter UV-Protected Foam Insulated Water Tank', sub: 'Water Tanks', img: 'assets/images/products/plumbing/tanks/overhead-water-tank-500l.webp', price: 3400, unit: 'Piece' },
  { id: 'plumb-61', name: '750 Liter 4-Layer Heavy Duty Overhead Water Tank', sub: 'Water Tanks', img: 'assets/images/products/plumbing/tanks/overhead-water-tank-1000l.webp', price: 4600, unit: 'Piece' },
  { id: 'plumb-62', name: '1500 Liter Commercial Water Storage Tank', sub: 'Water Tanks', img: 'assets/images/products/plumbing/tanks/overhead-water-tank-1000l.webp', price: 8900, unit: 'Piece' },
  { id: 'plumb-63', name: '2000 Liter Heavy Industrial Grade Polyethylene Tank', sub: 'Water Tanks', img: 'assets/images/products/plumbing/tanks/overhead-water-tank-1000l.webp', price: 11800, unit: 'Piece' },
  { id: 'plumb-64', name: 'Stainless Steel Anti-Cockroach Floor Drain Jali (150x150mm)', sub: 'Drainage', img: 'assets/images/products/plumbing/accessories/floor-drain-ss.webp', price: 280, unit: 'Piece' },
  { id: 'plumb-65', name: 'Heavy Brass Basin Waste Coupling with Pop-up Mechanism (32mm)', sub: 'Drainage', img: 'assets/images/products/plumbing/accessories/floor-drain-ss.webp', price: 320, unit: 'Piece' },
  { id: 'plumb-66', name: 'Chrome Plated Brass Bottle Trap for Counter Basins', sub: 'Drainage', img: 'assets/images/products/plumbing/accessories/floor-drain-ss.webp', price: 850, unit: 'Piece' },

  // G. BATHROOM ACCESSORIES (6 items)
  { id: 'plumb-67', name: '24-inch Stainless Steel Double Towel Rod with Shelf', sub: 'Bathroom Accessories', img: 'assets/images/products/plumbing/accessories/stainless-steel-towel-rod.webp', price: 850, unit: 'Piece' },
  { id: 'plumb-68', name: 'Solid Brass Chrome Round Towel Ring', sub: 'Bathroom Accessories', img: 'assets/images/products/plumbing/accessories/stainless-steel-towel-rod.webp', price: 340, unit: 'Piece' },
  { id: 'plumb-69', name: 'Wall Mounted Soap Dish with Water Drainage Slots', sub: 'Bathroom Accessories', img: 'assets/images/products/plumbing/accessories/soap-dish-dispenser.webp', price: 240, unit: 'Piece' },
  { id: 'plumb-70', name: 'Liquid Hand Soap Dispenser with SS Pump Head', sub: 'Bathroom Accessories', img: 'assets/images/products/plumbing/accessories/soap-dish-dispenser.webp', price: 420, unit: 'Piece' },
  { id: 'plumb-71', name: 'Double Robe & Clothes Hook (Chrome Plated Brass)', sub: 'Bathroom Accessories', img: 'assets/images/products/plumbing/accessories/soap-dish-dispenser.webp', price: 190, unit: 'Piece' },
  { id: 'plumb-72', name: '18x24 inch Moisture Resistant Frameless Beveled Mirror', sub: 'Bathroom Accessories', img: 'assets/images/products/plumbing/accessories/stainless-steel-towel-rod.webp', price: 950, unit: 'Piece' },

  // H. KITCHEN PLUMBING (3 items)
  { id: 'plumb-73', name: 'Handmade Single Bowl Stainless Steel Kitchen Sink (24x18 inch, 1.2mm)', sub: 'Kitchen Plumbing', img: 'assets/images/products/plumbing/accessories/stainless-kitchen-sink.webp', price: 3800, unit: 'Piece' },
  { id: 'plumb-74', name: 'Double Bowl Stainless Steel Sink with Drainboard (45x20 inch)', sub: 'Kitchen Plumbing', img: 'assets/images/products/plumbing/accessories/stainless-kitchen-sink.webp', price: 6200, unit: 'Piece' },
  { id: 'plumb-75', name: 'Heavy Duty Stainless Steel Anti-Clog Sink Waste Strainer', sub: 'Kitchen Plumbing', img: 'assets/images/products/plumbing/accessories/floor-drain-ss.webp', price: 220, unit: 'Piece' }
];

plumbItems.forEach(p => {
  addProduct({
    id: p.id,
    name: p.name,
    category: 'Plumbing & Sanitary',
    categorySlug: 'plumbing',
    subcategory: p.sub,
    brand: 'Sahu Traders Verified',
    description: `High performance ${p.name} built for corrosion resistance, long operational life, and leak-proof residential and commercial plumbing installations.`,
    specifications: { 'Category': p.sub, 'Finish': p.name.includes('Brass') ? 'Chrome Plated Brass' : (p.name.includes('Stainless') ? 'SS 304' : (p.name.includes('Ceramic') ? 'Glazed Ceramic' : 'High Grade Polymer')), 'Pressure Rating': 'Tested to 10 Bar' },
    image: p.img,
    images: [p.img],
    price: p.price,
    unit: p.unit,
    minimumQuantity: 1,
    featured: p.id === 'plumb-01' || p.id === 'plumb-15' || p.id === 'plumb-23' || p.id === 'plumb-59',
    priceVerificationStatus: 'indicative',
    searchKeywords: ['plumbing', 'sanitary', 'nal', 'tap', 'wash basin', 'sinki', 'commode', 'toilet', 'shower', 'pipe', 'tanki', 'tank', 'fitting', 'elbow', 'ball valve']
  });
});

// ============================================================================
// 8. ELECTRICAL ITEMS (Minimum 60 products)
// ============================================================================
const elecItems = [
  // A. SWITCHES & SOCKETS (14 items)
  { id: 'elec-01', name: '6A 1-Way Modular Rocker Switch (Fire Retardant White)', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-switch-1way.webp', price: 42, unit: 'Piece' },
  { id: 'elec-02', name: '6A 2-Way Modular Staircase Switch', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-switch-1way.webp', price: 65, unit: 'Piece' },
  { id: 'elec-03', name: '16A Heavy Duty Power Switch with Indicator (Geyser & AC)', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-power-switch-16a.webp', price: 110, unit: 'Piece' },
  { id: 'elec-04', name: '25A DP Heavy Motor & AC Switch with Indicator', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-power-switch-16a.webp', price: 185, unit: 'Piece' },
  { id: 'elec-05', name: 'Bell Push Modular Switch with Luminous Indicator', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/bell-push-switch.webp', price: 75, unit: 'Piece' },
  { id: 'elec-06', name: '3-Pin 6A Shuttered Safety Modular Socket', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-socket-6a.webp', price: 85, unit: 'Piece' },
  { id: 'elec-07', name: 'Combined 6A / 16A Universal Power Socket with Shutter', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-socket-6a.webp', price: 135, unit: 'Piece' },
  { id: 'elec-08', name: 'Dual USB 2.4A Fast Wall Charger Socket Module', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-socket-6a.webp', price: 480, unit: 'Piece' },
  { id: 'elec-09', name: '4-Step Stepped Hum-Free Ceiling Fan Regulator (1-Module)', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/fan-regulator-switch.webp', price: 210, unit: 'Piece' },
  { id: 'elec-10', name: 'Rotary Electronic Dimmer Switch (400W)', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/fan-regulator-switch.webp', price: 240, unit: 'Piece' },
  { id: 'elec-11', name: '8-Module Modular Cover Plate with Sturdy Metal Grid', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-cover-plate.webp', price: 160, unit: 'Piece' },
  { id: 'elec-12', name: '4-Module Modular Wall Cover Plate (Glossy White)', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-cover-plate.webp', price: 110, unit: 'Piece' },
  { id: 'elec-13', name: 'Weatherproof Outdoor Socket Cover Guard (IP55)', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-cover-plate.webp', price: 145, unit: 'Piece' },
  { id: 'elec-14', name: 'Night Guide LED Low-Wattage Step Light Module', sub: 'Switches & Sockets', img: 'assets/images/products/electrical/switches/modular-switch-1way.webp', price: 195, unit: 'Piece' },

  // B. WIRES & CABLES (13 items)
  { id: 'elec-15', name: '0.75 Sq. mm Flame Retardant Copper House Wire (90m Box)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/copper-wire-coil-red.webp', price: 920, unit: 'Box' },
  { id: 'elec-16', name: '1.0 Sq. mm FR Copper Single Core Wire (90m Box, Lighting)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/copper-wire-coil-red.webp', price: 1250, unit: 'Box' },
  { id: 'elec-17', name: '1.5 Sq. mm FR-LSH Copper Electrical Wire (90m Box, Socket)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/copper-wire-coil-red.webp', price: 1850, unit: 'Box' },
  { id: 'elec-18', name: '2.5 Sq. mm Heavy Duty Copper House Wire (90m Box, Power)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/copper-wire-coil-red.webp', price: 2950, unit: 'Box' },
  { id: 'elec-19', name: '4.0 Sq. mm Multi-Strand Copper Wire (90m Box, AC & Geyser)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/copper-wire-coil-blue.webp', price: 4600, unit: 'Box' },
  { id: 'elec-20', name: '6.0 Sq. mm High Ampere Mains Inflow Cable (90m Box)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/copper-wire-coil-blue.webp', price: 6800, unit: 'Box' },
  { id: 'elec-21', name: '10.0 Sq. mm Sub-Mains Heavy Copper Cable (90m Box)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/copper-wire-coil-blue.webp', price: 11200, unit: 'Box' },
  { id: 'elec-22', name: 'Pure Electrolytic Copper Green Earthing Wire (1.5mm, 90m)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/copper-wire-coil-blue.webp', price: 1750, unit: 'Box' },
  { id: 'elec-23', name: '3-Core Flat Submersible Pump Cable (2.5mm² per meter)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/submersible-flat-cable.webp', price: 48, unit: 'Meter' },
  { id: 'elec-24', name: '2-Core Flexible Twin Twisted Wire for Temporary Wiring (100m)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/submersible-flat-cable.webp', price: 650, unit: 'Bundle' },
  { id: 'elec-25', name: 'RG-6 Coaxial Satellite TV Dish Cable (100m Drum)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/armoured-power-cable.webp', price: 850, unit: 'Bundle' },
  { id: 'elec-26', name: 'Armoured 2-Core Aluminium Underground Cable (16mm² per meter)', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/armoured-power-cable.webp', price: 85, unit: 'Meter' },
  { id: 'elec-27', name: 'Armoured 4-Core Copper Heavy Duty LT Power Cable', sub: 'Wires & Cables', img: 'assets/images/products/electrical/wires/armoured-power-cable.webp', price: 180, unit: 'Meter' },

  // C. LIGHTING (14 items)
  { id: 'elec-28', name: '9W High-Lumen B22 Base LED Bulb (Cool Daylight)', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-bulb-9w-b22.webp', price: 85, unit: 'Piece' },
  { id: 'elec-29', name: '12W High-Efficiency LED Bulb (B22 Cap)', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-bulb-9w-b22.webp', price: 120, unit: 'Piece' },
  { id: 'elec-30', name: '5W Energy Saver LED Night/Lamp Bulb', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-bulb-9w-b22.webp', price: 65, unit: 'Piece' },
  { id: 'elec-31', name: '15W Bright Glow LED Bulb', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-bulb-9w-b22.webp', price: 165, unit: 'Piece' },
  { id: 'elec-32', name: '20W Heavy Duty Room LED Bulb (High Output)', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-bulb-9w-b22.webp', price: 240, unit: 'Piece' },
  { id: 'elec-33', name: '20W 4-Foot Slim Aluminium LED Batten Tube Light', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-batten-tube-light.webp', price: 280, unit: 'Piece' },
  { id: 'elec-34', name: '12W Round Concealed Slim LED Ceiling Panel Light', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-panel-light-ceiling.webp', price: 290, unit: 'Piece' },
  { id: 'elec-35', name: '15W Square Surface Mounted LED Downlight Panel', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-panel-light-ceiling.webp', price: 340, unit: 'Piece' },
  { id: 'elec-36', name: '7W Adjustable COB Focus Spotlight (Warm White / Daylight)', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-cob-spotlight.webp', price: 380, unit: 'Piece' },
  { id: 'elec-37', name: '3W Deep Recessed Cabinet & False Ceiling Downlight', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-cob-spotlight.webp', price: 180, unit: 'Piece' },
  { id: 'elec-38', name: '50W Outdoor IP66 Waterproof LED Flood Light', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-flood-light-outdoor.webp', price: 950, unit: 'Piece' },
  { id: 'elec-39', name: '100W Industrial Stadium LED Flood Light', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-flood-light-outdoor.webp', price: 1850, unit: 'Piece' },
  { id: 'elec-40', name: '5 Meter 12V High-Density Flexible LED Strip Light Roll', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-batten-tube-light.webp', price: 380, unit: 'Piece' },
  { id: 'elec-41', name: 'Modern Up-and-Down Outdoor Architectural Wall Sconce Light', sub: 'Lighting', img: 'assets/images/products/electrical/lighting/led-cob-spotlight.webp', price: 620, unit: 'Piece' },

  // D. ELECTRICAL PROTECTION (8 items)
  { id: 'elec-42', name: 'Single Pole (SP) 16A C-Curve Miniature Circuit Breaker (MCB)', sub: 'Electrical Protection', img: 'assets/images/products/electrical/protection/mcb-single-pole.webp', price: 145, unit: 'Piece' },
  { id: 'elec-43', name: 'Single Pole (SP) 25A C-Curve Power MCB', sub: 'Electrical Protection', img: 'assets/images/products/electrical/protection/mcb-single-pole.webp', price: 155, unit: 'Piece' },
  { id: 'elec-44', name: 'Double Pole (DP) 32A Main Isolator MCB', sub: 'Electrical Protection', img: 'assets/images/products/electrical/protection/mcb-double-pole.webp', price: 380, unit: 'Piece' },
  { id: 'elec-45', name: 'Double Pole (DP) 63A Heavy Main Line MCB', sub: 'Electrical Protection', img: 'assets/images/products/electrical/protection/mcb-double-pole.webp', price: 460, unit: 'Piece' },
  { id: 'elec-46', name: 'Four Pole (FP) 63A 3-Phase Industrial MCB', sub: 'Electrical Protection', img: 'assets/images/products/electrical/protection/mcb-four-pole.webp', price: 850, unit: 'Piece' },
  { id: 'elec-47', name: 'Residual Current Circuit Breaker (RCCB / ELCB 40A, 30mA)', sub: 'Electrical Protection', img: 'assets/images/products/electrical/protection/mcb-double-pole.webp', price: 1650, unit: 'Piece' },
  { id: 'elec-48', name: '8-Way Double Door Metal Enclosure Distribution Box (MCB DB)', sub: 'Electrical Protection', img: 'assets/images/products/electrical/protection/mcb-distribution-box.webp', price: 820, unit: 'Piece' },
  { id: 'elec-49', name: '63A Heavy Duty Manual Changeover Knife Switch (Main Supply)', sub: 'Electrical Protection', img: 'assets/images/products/electrical/protection/mcb-distribution-box.webp', price: 950, unit: 'Piece' },

  // E. ACCESSORIES & FANS (15 items)
  { id: 'elec-50', name: '20mm Heavy Duty Rigid PVC Electrical Conduit Pipe (10ft)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/accessories/pvc-electrical-conduit.webp', price: 65, unit: 'Piece' },
  { id: 'elec-51', name: '25mm Medium Duty PVC Electrical Conduit Pipe (10ft)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/accessories/pvc-electrical-conduit.webp', price: 78, unit: 'Piece' },
  { id: 'elec-52', name: '20mm Flexible Corrugated PVC Pipe for False Ceilings (50m Coil)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/accessories/pvc-electrical-conduit.webp', price: 340, unit: 'Bundle' },
  { id: 'elec-53', name: 'Galvanized Iron GI Modular Concealed Gang Box (8-Module)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/accessories/gi-modular-gang-box.webp', price: 75, unit: 'Piece' },
  { id: 'elec-54', name: 'GI Modular Concealed Gang Box (4-Module)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/accessories/gi-modular-gang-box.webp', price: 55, unit: 'Piece' },
  { id: 'elec-55', name: 'Deep Metal Octagonal Ceiling Fan Junction Box', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/accessories/gi-modular-gang-box.webp', price: 42, unit: 'Piece' },
  { id: 'elec-56', name: 'Fire Retardant PVC Electrical Insulation Tape (Pack of 5)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/accessories/electrical-insulation-tape.webp', price: 45, unit: 'Piece' },
  { id: 'elec-57', name: 'Self-Locking Heavy Duty Nylon Cable Ties (Pack of 100)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/accessories/electrical-insulation-tape.webp', price: 85, unit: 'Box' },
  { id: 'elec-58', name: 'Hardened Steel Nail Plastic Cable Clips (Pack of 100)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/accessories/electrical-insulation-tape.webp', price: 40, unit: 'Box' },
  { id: 'elec-59', name: '4-Socket Surge Protected Heavy Extension Spike Guard (2m)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/switches/modular-cover-plate.webp', price: 380, unit: 'Piece' },
  { id: 'elec-60', name: '16A 3-Pin Heavy Power Top Plug with Indicator', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/switches/modular-socket-6a.webp', price: 65, unit: 'Piece' },
  { id: 'elec-61', name: 'Copper Clad Chemical Ground Earthing Rod (10ft with Clamp)', sub: 'Electrical Accessories', img: 'assets/images/products/electrical/wires/copper-wire-coil-blue.webp', price: 850, unit: 'Piece' },
  { id: 'elec-62', name: '1200mm (48-inch) High-Speed 400 RPM Decorative Ceiling Fan', sub: 'Fans', img: 'assets/images/products/electrical/fans/ceiling-fan-3blade.webp', price: 1650, unit: 'Piece' },
  { id: 'elec-63', name: '150mm (6-inch) High-Suction Silent Bathroom Exhaust Fan', sub: 'Fans', img: 'assets/images/products/electrical/fans/exhaust-fan-bathroom.webp', price: 780, unit: 'Piece' },
  { id: 'elec-64', name: '400mm Wall-Mounted Oscillating Fan with Dual Pull Cords', sub: 'Fans', img: 'assets/images/products/electrical/fans/exhaust-fan-bathroom.webp', price: 1450, unit: 'Piece' }
];

elecItems.forEach(e => {
  addProduct({
    id: e.id,
    name: e.name,
    category: 'Electrical Items',
    categorySlug: 'electrical',
    subcategory: e.sub,
    brand: 'Sahu Traders Verified',
    description: `Safe, ISI certified ${e.name} with flame retardant construction, low power consumption, and long operational life for residential electrical circuits.`,
    specifications: { 'Category': e.sub, 'Certification': 'ISI Mark Compliant', 'Voltage': '220V - 240V AC 50Hz', 'Fire Rating': 'FR / FR-LSH Grade' },
    image: e.img,
    images: [e.img],
    price: e.price,
    unit: e.unit,
    minimumQuantity: 1,
    featured: e.id === 'elec-01' || e.id === 'elec-17' || e.id === 'elec-28' || e.id === 'elec-42',
    priceVerificationStatus: 'indicative',
    searchKeywords: ['electrical', 'taar', 'wire', 'cable', 'switch', 'socket', 'bulb', 'led', 'tube light', 'mcb', 'fuse', 'fan', 'pankha', 'conduit']
  });
});

// ============================================================================
// 9. CONSTRUCTION CHEMICALS & ACCESSORIES (12 items)
// ============================================================================
const chemItems = [
  { id: 'chem-01', name: 'Polymer-Modified Heavy Tile Adhesive (Type 2, 20kg Bag)', sub: 'Tile Adhesive', price: 380, img: 'assets/images/products/chemicals/tile-adhesive-bag.webp', unit: 'Bag', cat: 'Tiles & Wall Tiles', slug: 'tiles' },
  { id: 'chem-02', name: 'Waterproof Epoxy Tile Grout with Resin Hardener (1kg Kit)', sub: 'Tile Grout', price: 420, img: 'assets/images/products/chemicals/tile-adhesive-bag.webp', unit: 'Piece', cat: 'Tiles & Wall Tiles', slug: 'tiles' },
  { id: 'chem-03', name: 'Integral Liquid Waterproofing Compound for Concrete (5 Liter)', sub: 'Waterproofing', price: 620, img: 'assets/images/products/chemicals/waterproofing-liquid-can.webp', unit: 'Piece', cat: 'Cement', slug: 'cement' },
  { id: 'chem-04', name: 'Polymer Wall Care Putty for Exterior & Interior (40kg Bag)', sub: 'Wall Putty', price: 780, img: 'assets/images/products/chemicals/tile-adhesive-bag.webp', unit: 'Bag', cat: 'Cement', slug: 'cement' },
  { id: 'chem-05', name: 'Fast Setting Clear PVC Solvent Cement (500ml Tin with Dauber)', sub: 'Pipes & Fittings', price: 210, img: 'assets/images/products/chemicals/waterproofing-liquid-can.webp', unit: 'Piece', cat: 'Plumbing & Sanitary', slug: 'plumbing' },
  { id: 'chem-06', name: 'Heavy Duty Medium Bodied CPVC Solvent Cement (250ml)', sub: 'Pipes & Fittings', price: 165, img: 'assets/images/products/chemicals/waterproofing-liquid-can.webp', unit: 'Piece', cat: 'Plumbing & Sanitary', slug: 'plumbing' },
  { id: 'chem-07', name: '100% Virgin PTFE Thread Seal Teflon Tape (12mm x 10m, Pack of 10)', sub: 'Pipes & Fittings', price: 95, img: 'assets/images/products/electrical/accessories/electrical-insulation-tape.webp', unit: 'Box', cat: 'Plumbing & Sanitary', slug: 'plumbing' },
  { id: 'chem-08', name: 'Multi-Purpose RTV Neutral Silicone Sealant Cartridge (Clear)', sub: 'Sealants', price: 220, img: 'assets/images/products/chemicals/waterproofing-liquid-can.webp', unit: 'Piece', cat: 'Plumbing & Sanitary', slug: 'plumbing' },
  { id: 'chem-09', name: 'Reusable Tile Leveling System Clips & Wedges (100 Pcs Kit)', sub: 'Tile Tools', price: 340, img: 'assets/images/products/chemicals/tile-adhesive-bag.webp', unit: 'Box', cat: 'Tiles & Wall Tiles', slug: 'tiles' },
  { id: 'chem-10', name: 'Cross Tile Spacers 3mm for Uniform Grouting (Pack of 200)', sub: 'Tile Tools', price: 85, img: 'assets/images/products/chemicals/tile-adhesive-bag.webp', unit: 'Box', cat: 'Tiles & Wall Tiles', slug: 'tiles' }
];

chemItems.forEach(ch => {
  addProduct({
    id: ch.id,
    name: ch.name,
    category: ch.cat,
    categorySlug: ch.slug,
    subcategory: ch.sub,
    brand: 'Sahu Traders Verified',
    description: `High performance ${ch.name} for construction joints, waterproofing, bonding and surface preparation.`,
    specifications: { 'Product Type': ch.sub, 'Packaging': ch.unit, 'Application': 'Construction & Waterproofing' },
    image: ch.img,
    images: [ch.img],
    price: ch.price,
    unit: ch.unit,
    minimumQuantity: 1,
    featured: false,
    priceVerificationStatus: 'indicative',
    searchKeywords: ['chemical', 'adhesive', 'waterproofing', 'putty', 'teflon', 'grout', 'silicone', 'solvent cement']
  });
});

console.log(`Successfully generated ${products.length} products across all categories.`);
fs.writeFileSync('data/products.json', JSON.stringify(products, null, 2));
console.log('Saved data/products.json successfully.');
