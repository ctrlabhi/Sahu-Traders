const sharp = require('sharp');
const fs = require('fs');

// 1. White Cement 25kg Bag
const whiteCementSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="600" fill="#f8fafc"/>
  <ellipse cx="300" cy="530" rx="190" ry="22" fill="#334155" opacity="0.12"/>
  <g transform="translate(140, 70)">
    <path d="M20,30 Q160,10 300,30 L290,420 Q160,435 30,420 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M16,30 Q160,8 304,30 L300,50 Q160,30 20,50 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
    <line x1="25" y1="38" x2="295" y2="38" stroke="#64748b" stroke-width="2" stroke-dasharray="6,4"/>
    
    <rect x="30" y="110" width="260" height="160" fill="#1e3a8a" rx="4"/>
    <text x="160" y="160" font-family="Arial, sans-serif" font-weight="bold" font-size="24" fill="#ffffff" text-anchor="middle">WHITE CEMENT</text>
    <text x="160" y="190" font-family="Arial, sans-serif" font-weight="bold" font-size="14" fill="#f59e0b" text-anchor="middle">HIGH REFLECTIVE GRADE</text>
    <rect x="80" y="215" width="160" height="32" fill="#f59e0b" rx="3"/>
    <text x="160" y="237" font-family="Arial, sans-serif" font-weight="bold" font-size="14" fill="#0f172a" text-anchor="middle">25 KG NETT</text>
    
    <text x="160" y="320" font-family="Arial, sans-serif" font-weight="bold" font-size="13" fill="#475569" text-anchor="middle">PORTLAND WHITE CEMENT</text>
    <text x="160" y="345" font-family="Arial, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">For Wall Care Putty &amp; Tile Grouting</text>
    <line x1="35" y1="410" x2="285" y2="410" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6,4"/>
  </g>
</svg>
`;

// 2. Tile Adhesive 20kg Bag
const tileAdhesiveSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="600" fill="#f8fafc"/>
  <ellipse cx="300" cy="530" rx="190" ry="22" fill="#334155" opacity="0.12"/>
  <g transform="translate(140, 70)">
    <path d="M20,30 Q160,10 300,30 L290,420 Q160,435 30,420 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M16,30 Q160,8 304,30 L300,50 Q160,30 20,50 Z" fill="#fee2e2" stroke="#f87171" stroke-width="1.5"/>
    <line x1="25" y1="38" x2="295" y2="38" stroke="#dc2626" stroke-width="2" stroke-dasharray="6,4"/>
    
    <rect x="30" y="110" width="260" height="160" fill="#b91c1c" rx="4"/>
    <text x="160" y="160" font-family="Arial, sans-serif" font-weight="bold" font-size="24" fill="#ffffff" text-anchor="middle">TILE ADHESIVE</text>
    <text x="160" y="190" font-family="Arial, sans-serif" font-weight="bold" font-size="13" fill="#fef08a" text-anchor="middle">POLYMER MODIFIED GREY</text>
    <rect x="80" y="215" width="160" height="32" fill="#fef08a" rx="3"/>
    <text x="160" y="237" font-family="Arial, sans-serif" font-weight="bold" font-size="14" fill="#991b1b" text-anchor="middle">20 KG NETT</text>
    
    <text x="160" y="320" font-family="Arial, sans-serif" font-weight="bold" font-size="13" fill="#475569" text-anchor="middle">FOR FLOOR &amp; WALL TILES</text>
    <text x="160" y="345" font-family="Arial, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">High Bond Strength &amp; No Shrinkage</text>
    <line x1="35" y1="410" x2="285" y2="410" stroke="#f87171" stroke-width="2" stroke-dasharray="6,4"/>
  </g>
</svg>
`;

// 3. Waterproofing Liquid Can
const waterproofingCanSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="600" fill="#f8fafc"/>
  <ellipse cx="300" cy="530" rx="180" ry="20" fill="#334155" opacity="0.14"/>
  <g transform="translate(150, 80)">
    <!-- Jerrycan handle -->
    <path d="M120,40 L120,10 L180,10 L180,40" stroke="#0284c7" stroke-width="16" fill="none" stroke-linejoin="round"/>
    <!-- Jerrycan cap -->
    <rect x="210" y="18" width="45" height="24" fill="#dc2626" rx="3"/>
    <!-- Container Body -->
    <path d="M40,40 L260,40 Q280,40 280,60 L280,410 Q280,430 260,430 L40,430 Q20,430 20,410 L20,60 Q20,40 40,40 Z" fill="#0284c7"/>
    <!-- Label -->
    <rect x="40" y="130" width="220" height="240" fill="#ffffff" rx="4"/>
    <text x="150" y="175" font-family="Arial, sans-serif" font-weight="bold" font-size="20" fill="#0369a1" text-anchor="middle">WATERPROOFING</text>
    <text x="150" y="200" font-family="Arial, sans-serif" font-weight="bold" font-size="13" fill="#ea580c" text-anchor="middle">INTEGRAL COMPOUND</text>
    <rect x="70" y="225" width="160" height="30" fill="#ea580c" rx="3"/>
    <text x="150" y="246" font-family="Arial, sans-serif" font-weight="bold" font-size="14" fill="#ffffff" text-anchor="middle">5 LITRE PACK</text>
    <text x="150" y="295" font-family="Arial, sans-serif" font-size="12" fill="#475569" text-anchor="middle">For Concrete &amp; Plaster</text>
    <text x="150" y="320" font-family="Arial, sans-serif" font-size="11" fill="#64748b" text-anchor="middle">Prevents Dampness &amp; Leakage</text>
  </g>
</svg>
`;

async function run() {
  await sharp(Buffer.from(whiteCementSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/cement/cement-white-bag.webp');
  console.log('Saved cement-white-bag.webp');
  await sharp(Buffer.from(tileAdhesiveSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/chemicals/tile-adhesive-bag.webp');
  console.log('Saved tile-adhesive-bag.webp');
  await sharp(Buffer.from(waterproofingCanSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/chemicals/waterproofing-liquid-can.webp');
  console.log('Saved waterproofing-liquid-can.webp');
}
run().catch(console.error);
