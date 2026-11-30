const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// 1. Carrara White Marble (Italian White with grey veins)
const carraraSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="carraraBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fdfdfd"/>
      <stop offset="40%" stop-color="#f4f5f8"/>
      <stop offset="80%" stop-color="#e9ebf0"/>
      <stop offset="100%" stop-color="#f0f2f5"/>
    </linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5"/>
    </filter>
    <filter id="med" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2"/>
    </filter>
  </defs>
  <rect width="600" height="600" fill="url(#carraraBg)"/>
  <!-- Primary soft cloud wash -->
  <path d="M-50,100 Q150,170 280,310 T590,520 L650,480 Q320,240 180,110 Z" fill="#cfd5df" opacity="0.35" filter="url(#soft)"/>
  <path d="M120,-40 Q220,160 380,300 T620,440" stroke="#d5dbe4" stroke-width="28" fill="none" opacity="0.4" filter="url(#soft)"/>
  <!-- Medium structure veins -->
  <path d="M-20,115 Q130,165 210,235 Q300,315 410,375 T610,535" stroke="#979fa9" stroke-width="6" fill="none" opacity="0.75" filter="url(#med)"/>
  <path d="M130,-20 Q230,150 295,220 Q385,310 510,380 T620,425" stroke="#9ba4ae" stroke-width="5" fill="none" opacity="0.7" filter="url(#med)"/>
  <path d="M210,235 Q275,255 335,230 T470,250" stroke="#8c949f" stroke-width="3.5" fill="none" opacity="0.65" filter="url(#med)"/>
  <!-- Fine crisp hair veins -->
  <path d="M-10,120 Q125,168 208,236 Q255,275 305,320 Q405,378 605,538" stroke="#717a86" stroke-width="2" fill="none" opacity="0.8"/>
  <path d="M135,-15 Q232,152 296,222 Q342,268 412,322 T615,427" stroke="#757e8a" stroke-width="1.8" fill="none" opacity="0.75"/>
  <path d="M70,145 Q130,205 170,210" stroke="#68727e" stroke-width="1.5" fill="none" opacity="0.7"/>
  <path d="M255,280 Q295,335 325,365" stroke="#68727e" stroke-width="1.5" fill="none" opacity="0.7"/>
  <path d="M375,355 Q435,425 475,445" stroke="#68727e" stroke-width="1.8" fill="none" opacity="0.7"/>
  <path d="M405,225 Q445,215 495,235" stroke="#757e8a" stroke-width="1.4" fill="none" opacity="0.6"/>
  <path d="M-20,380 Q85,410 155,490 T235,620" stroke="#8d95a2" stroke-width="3.5" fill="none" opacity="0.6" filter="url(#med)"/>
  <path d="M-15,385 Q88,412 157,492 T238,618" stroke="#6b7481" stroke-width="1.5" fill="none" opacity="0.75"/>
  <!-- Edge and bevel sheen -->
  <rect x="2" y="2" width="596" height="596" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.9"/>
  <rect x="0" y="0" width="600" height="600" fill="none" stroke="#d5d8de" stroke-width="1"/>
</svg>
`;

// 2. Calacatta Gold Marble (Luminous white with warm gold and amber veins)
const calacattaSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="calBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffefa"/>
      <stop offset="45%" stop-color="#fdfbf5"/>
      <stop offset="85%" stop-color="#f5f0e4"/>
      <stop offset="100%" stop-color="#faf7ee"/>
    </linearGradient>
    <filter id="softG" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
    <filter id="medG" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2.5"/>
    </filter>
  </defs>
  <rect width="600" height="600" fill="url(#calBg)"/>
  <!-- Broad gold/honey cloud wash -->
  <path d="M-30,40 Q180,120 290,260 T560,560" stroke="#e0ca9e" stroke-width="38" fill="none" opacity="0.45" filter="url(#softG)"/>
  <path d="M180,-30 Q310,130 430,280 T630,410" stroke="#d8bc88" stroke-width="28" fill="none" opacity="0.4" filter="url(#softG)"/>
  <!-- Charcoal-grey companion vein -->
  <path d="M-20,50 Q170,130 280,265 T550,565" stroke="#7e8590" stroke-width="5" fill="none" opacity="0.55" filter="url(#medG)"/>
  <!-- Rich Ochre Gold Core Veins -->
  <path d="M-25,42 Q185,122 292,262 Q395,385 558,558" stroke="#b8934a" stroke-width="5" fill="none" opacity="0.85" filter="url(#medG)"/>
  <path d="M-22,44 Q186,124 294,264 Q397,387 560,560" stroke="#8d6c29" stroke-width="2.2" fill="none" opacity="0.9"/>
  <!-- Gold branches -->
  <path d="M120,95 Q190,140 230,135 T340,165" stroke="#b08a3d" stroke-width="2.5" fill="none" opacity="0.8"/>
  <path d="M260,225 Q325,290 355,340" stroke="#886622" stroke-width="2" fill="none" opacity="0.8"/>
  <path d="M370,355 Q440,430 480,445" stroke="#aa8336" stroke-width="2.2" fill="none" opacity="0.8"/>
  <!-- Secondary diagonal branch -->
  <path d="M190,-25 Q315,135 432,282 T628,408" stroke="#a47f33" stroke-width="3" fill="none" opacity="0.75" filter="url(#medG)"/>
  <path d="M192,-23 Q316,137 433,284 T630,410" stroke="#7a5b1c" stroke-width="1.6" fill="none" opacity="0.85"/>
  <!-- Light marble accents -->
  <path d="M410,260 Q475,250 535,275" stroke="#c49f53" stroke-width="1.8" fill="none" opacity="0.7"/>
  <rect x="2" y="2" width="596" height="596" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.9"/>
  <rect x="0" y="0" width="600" height="600" fill="none" stroke="#dcd3c0" stroke-width="1"/>
</svg>
`;

// 3. Nero Marquina Black Marble (Deep black with bright crystalline white veins)
const neroSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="neroBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#141416"/>
      <stop offset="50%" stop-color="#1c1d22"/>
      <stop offset="100%" stop-color="#111214"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3"/>
    </filter>
  </defs>
  <rect width="600" height="600" fill="url(#neroBg)"/>
  <!-- Soft grey haze under veins -->
  <path d="M30,-20 L210,180 L350,330 L580,620" stroke="#484d59" stroke-width="18" fill="none" opacity="0.4" filter="url(#glow)"/>
  <path d="M220,-20 L380,190 L490,360 L620,490" stroke="#3e434e" stroke-width="14" fill="none" opacity="0.35" filter="url(#glow)"/>
  <!-- Lightning crisp white primary veins -->
  <path d="M35,-20 L110,65 L165,115 L215,185 L285,255 L355,335 L445,435 L515,525 L585,620" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.95"/>
  <path d="M35,-20 L110,65 L165,115 L215,185 L285,255 L355,335 L445,435 L515,525 L585,620" stroke="#cbd2dc" stroke-width="7" fill="none" opacity="0.45" filter="url(#glow)"/>
  <!-- Branching sharp white cracks -->
  <path d="M165,115 L230,125 L290,110 L340,125" stroke="#e8edf5" stroke-width="1.8" fill="none" opacity="0.85"/>
  <path d="M215,185 L255,225 L270,285" stroke="#e0e6f0" stroke-width="1.5" fill="none" opacity="0.8"/>
  <path d="M355,335 L395,330 L455,360 L495,350" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.9"/>
  <path d="M445,435 L480,480 L520,490" stroke="#d5dde8" stroke-width="1.6" fill="none" opacity="0.8"/>
  <!-- Second diagonal lightning vein -->
  <path d="M225,-20 L285,60 L385,195 L440,270 L495,365 L565,425 L620,490" stroke="#ffffff" stroke-width="2.2" fill="none" opacity="0.9"/>
  <path d="M385,195 L445,180 L510,195" stroke="#ccd5e2" stroke-width="1.4" fill="none" opacity="0.75"/>
  <!-- Fine white micro-fractures -->
  <path d="M-10,340 L80,370 L140,450 L190,580" stroke="#b0b9c6" stroke-width="1.5" fill="none" opacity="0.6"/>
  <path d="M470,80 L530,120 L580,105" stroke="#b0b9c6" stroke-width="1.2" fill="none" opacity="0.55"/>
  <!-- Beveled edge polish -->
  <rect x="2" y="2" width="596" height="596" fill="none" stroke="#4a505b" stroke-width="1.5" opacity="0.7"/>
  <rect x="0" y="0" width="600" height="600" fill="none" stroke="#2a2d33" stroke-width="1"/>
</svg>
`;

// 4. Wooden Plank Teak (Horizontal rich natural teak timber grain)
const teakSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="plankBg1" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#b87a41"/>
      <stop offset="50%" stop-color="#a66a33"/>
      <stop offset="100%" stop-color="#8e5826"/>
    </linearGradient>
    <linearGradient id="plankBg2" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ab6e36"/>
      <stop offset="50%" stop-color="#995f2a"/>
      <stop offset="100%" stop-color="#7e4a1c"/>
    </linearGradient>
    <linearGradient id="plankBg3" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#bd8147"/>
      <stop offset="50%" stop-color="#a46931"/>
      <stop offset="100%" stop-color="#8a5320"/>
    </linearGradient>
  </defs>
  <!-- Plank 1 (0 to 198) -->
  <rect x="0" y="0" width="600" height="198" fill="url(#plankBg1)"/>
  <!-- Wood grain curves plank 1 -->
  <path d="M-50,30 Q150,15 300,32 T650,28" stroke="#754419" stroke-width="2.5" fill="none" opacity="0.45"/>
  <path d="M-50,60 Q200,45 350,65 T650,55" stroke="#5d3310" stroke-width="3" fill="none" opacity="0.5"/>
  <path d="M-50,90 Q120,110 320,85 T650,95" stroke="#c98d52" stroke-width="2" fill="none" opacity="0.4"/>
  <path d="M-50,130 Q180,115 340,135 T650,125" stroke="#5d3310" stroke-width="3.5" fill="none" opacity="0.55"/>
  <path d="M-50,165 Q250,180 420,160 T650,170" stroke="#754419" stroke-width="2" fill="none" opacity="0.45"/>
  <!-- Plank groove 1 -->
  <rect x="0" y="198" width="600" height="4" fill="#2d1706"/>

  <!-- Plank 2 (202 to 398) -->
  <rect x="0" y="202" width="600" height="196" fill="url(#plankBg2)"/>
  <path d="M-50,225 Q160,240 330,220 T650,230" stroke="#572e0d" stroke-width="3" fill="none" opacity="0.5"/>
  <!-- Knot on plank 2 -->
  <ellipse cx="220" cy="300" rx="45" ry="22" stroke="#452207" stroke-width="3.5" fill="none" opacity="0.6"/>
  <ellipse cx="220" cy="300" rx="25" ry="12" stroke="#3b1c04" stroke-width="3" fill="none" opacity="0.7"/>
  <circle cx="220" cy="300" r="6" fill="#2d1402"/>
  <path d="M-50,285 Q140,270 170,295 T275,305 Q350,285 650,280" stroke="#572e0d" stroke-width="2.5" fill="none" opacity="0.5"/>
  <path d="M-50,330 Q140,345 175,310 T275,310 Q370,335 650,340" stroke="#703d14" stroke-width="3" fill="none" opacity="0.5"/>
  <path d="M-50,370 Q220,355 410,375 T650,365" stroke="#bc7f43" stroke-width="2" fill="none" opacity="0.4"/>
  <!-- Plank groove 2 -->
  <rect x="0" y="398" width="600" height="4" fill="#2d1706"/>

  <!-- Plank 3 (402 to 600) -->
  <rect x="0" y="402" width="600" height="198" fill="url(#plankBg3)"/>
  <path d="M-50,430 Q180,415 360,435 T650,425" stroke="#542b0a" stroke-width="3.5" fill="none" opacity="0.5"/>
  <path d="M-50,470 Q130,490 310,465 T650,475" stroke="#6e3911" stroke-width="2.5" fill="none" opacity="0.45"/>
  <path d="M-50,510 Q240,530 430,505 T650,515" stroke="#c7894d" stroke-width="2.2" fill="none" opacity="0.4"/>
  <path d="M-50,555 Q170,540 350,560 T650,550" stroke="#4f2708" stroke-width="3.2" fill="none" opacity="0.55"/>
  <!-- Fine timber texture overlay -->
  <line x1="0" y1="1" x2="600" y2="1" stroke="#e0a56d" stroke-width="1.5" opacity="0.6"/>
  <line x1="0" y1="203" x2="600" y2="203" stroke="#d4965c" stroke-width="1.5" opacity="0.5"/>
  <line x1="0" y1="403" x2="600" y2="403" stroke="#e0a56d" stroke-width="1.5" opacity="0.6"/>
</svg>
`;

// 5. Grey Granite Finish (Salt-and-pepper architectural granite speckled texture)
let graniteSpeckles = '';
const colors = ['#ffffff', '#22252a', '#6b7280', '#9ca3af', '#374151', '#e5e7eb', '#111827'];
for (let i = 0; i < 700; i++) {
  const cx = Math.floor(Math.sin(i * 137.5) * 295 + 300);
  const cy = Math.floor(Math.cos(i * 223.1) * 295 + 300);
  const r = ((i % 5) + 1) * 1.4;
  const col = colors[i % colors.length];
  const op = (0.35 + (i % 50) * 0.01).toFixed(2);
  graniteSpeckles += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" opacity="${op}"/>\n`;
}
const graniteSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="600" fill="#717985"/>
  <defs>
    <radialGradient id="graniteShade" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#808896" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#555c68" stop-opacity="0.9"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#graniteShade)"/>
  ${graniteSpeckles}
  <!-- Tile Border Chamfer -->
  <rect x="2" y="2" width="596" height="596" fill="none" stroke="#9aa3af" stroke-width="2" opacity="0.8"/>
  <rect x="0" y="0" width="600" height="600" fill="none" stroke="#4b5563" stroke-width="1"/>
</svg>
`;

// 6. Subway White Beveled Tile (3x3 grid of beveled subway metro tiles with grout)
let subwayTiles = '';
const rows = 4;
const cols = 2;
const tileW = 286;
const tileH = 138;
const grout = 8;
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < 3; c++) {
    const x = c * (tileW + grout) - ((r % 2 === 1) ? (tileW / 2 + grout / 2) : 0);
    const y = r * (tileH + grout) + grout;
    subwayTiles += `
      <g transform="translate(${x}, ${y})">
        <rect width="${tileW}" height="${tileH}" fill="#fcfcfd" rx="2"/>
        <!-- Beveled edges -->
        <polygon points="0,0 ${tileW},0 ${tileW - 14},14 14,14" fill="#ffffff" opacity="0.9"/>
        <polygon points="0,0 14,14 14,${tileH - 14} 0,${tileH}" fill="#e8ebef" opacity="0.9"/>
        <polygon points="${tileW},0 ${tileW},${tileH} ${tileW - 14},${tileH - 14} ${tileW - 14},14" fill="#d2d7df" opacity="0.8"/>
        <polygon points="0,${tileH} 14,${tileH - 14} ${tileW - 14},${tileH - 14} ${tileW},${tileH}" fill="#cbd0d9" opacity="0.85"/>
        <rect x="14" y="14" width="${tileW - 28}" height="${tileH - 28}" fill="#f5f7fa"/>
      </g>
    `;
  }
}
const subwaySvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="600" fill="#9fa7b3"/>
  <g clip-path="url(#bounds)">
    <clipPath id="bounds">
      <rect width="600" height="600"/>
    </clipPath>
    ${subwayTiles}
  </g>
</svg>
`;

// 7. Moroccan Encaustic Geometric Tile (Navy, Ochre Gold, Ivory)
const moroccanSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="moroccanUnit" width="300" height="300" patternUnits="userSpaceOnUse">
      <rect width="300" height="300" fill="#fdfbf7"/>
      <!-- Outer navy star corners -->
      <polygon points="0,0 60,0 0,60" fill="#1b2a47"/>
      <polygon points="300,0 240,0 300,60" fill="#1b2a47"/>
      <polygon points="0,300 60,300 0,240" fill="#1b2a47"/>
      <polygon points="300,300 240,300 300,240" fill="#1b2a47"/>
      <!-- Moroccan 8-point geometric star in center -->
      <rect x="75" y="75" width="150" height="150" fill="#2a3f65" rx="4"/>
      <rect x="75" y="75" width="150" height="150" fill="#c9913d" rx="4" transform="rotate(45 150 150)"/>
      <circle cx="150" cy="150" r="58" fill="#1b2a47"/>
      <circle cx="150" cy="150" r="42" fill="#fdfbf7"/>
      <circle cx="150" cy="150" r="26" fill="#c9913d"/>
      <circle cx="150" cy="150" r="10" fill="#1b2a47"/>
      <!-- Radiating floral petals -->
      <path d="M150,25 Q135,75 150,92 Q165,75 150,25 Z" fill="#2a3f65"/>
      <path d="M150,275 Q135,225 150,208 Q165,225 150,275 Z" fill="#2a3f65"/>
      <path d="M25,150 Q75,135 92,150 Q75,165 25,150 Z" fill="#2a3f65"/>
      <path d="M275,150 Q225,135 208,150 Q225,165 275,150 Z" fill="#2a3f65"/>
      <!-- Ochre accent diamonds -->
      <polygon points="150,0 168,22 150,44 132,22" fill="#c9913d"/>
      <polygon points="150,300 168,278 150,256 132,278" fill="#c9913d"/>
      <polygon points="0,150 22,168 44,150 22,132" fill="#c9913d"/>
      <polygon points="300,150 278,168 256,150 278,132" fill="#c9913d"/>
      <!-- Grid grout -->
      <rect width="300" height="300" fill="none" stroke="#d8d4cc" stroke-width="2"/>
    </pattern>
  </defs>
  <rect width="600" height="600" fill="url(#moroccanUnit)"/>
  <rect x="0" y="0" width="600" height="600" fill="none" stroke="#beb7a8" stroke-width="3"/>
</svg>
`;

// 8. Heavy Duty Parking Tile (Anti-skid 8-button embossed charcoal parking tile)
let buttons = '';
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    const cx = c * 136 + 96;
    const cy = r * 136 + 96;
    buttons += `
      <g transform="translate(${cx}, ${cy})">
        <!-- Embossed button shadow -->
        <circle cx="2" cy="3" r="44" fill="#17191c" opacity="0.8"/>
        <!-- Button base -->
        <circle cx="0" cy="0" r="44" fill="#353a42"/>
        <!-- Convex highlight ring -->
        <circle cx="-3" cy="-3" r="42" fill="none" stroke="#525a66" stroke-width="4" opacity="0.85"/>
        <circle cx="3" cy="3" r="42" fill="none" stroke="#1f2227" stroke-width="4" opacity="0.9"/>
        <!-- Inner stud texture -->
        <circle cx="0" cy="0" r="32" fill="#2c3138"/>
        <circle cx="-1" cy="-2" r="14" fill="#434954"/>
      </g>
    `;
  }
}
const parkingSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <!-- Concrete heavy duty textured dark base -->
  <rect width="600" height="600" fill="#26292f"/>
  <defs>
    <radialGradient id="parkingShade" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#30353d"/>
      <stop offset="100%" stop-color="#1c1e22"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#parkingShade)"/>
  ${buttons}
  <!-- Anti-skid heavy chamfered perimeter -->
  <rect x="6" y="6" width="588" height="588" fill="none" stroke="#484f5b" stroke-width="6"/>
  <rect x="0" y="0" width="600" height="600" fill="none" stroke="#111315" stroke-width="4"/>
</svg>
`;

async function generateAll() {
  const assets = [
    { svg: carraraSvg, path: 'assets/images/products/tiles/tile-carrara-white.webp', name: 'Carrara White Marble' },
    { svg: calacattaSvg, path: 'assets/images/products/tiles/tile-calacatta-gold.webp', name: 'Calacatta Gold' },
    { svg: neroSvg, path: 'assets/images/products/tiles/tile-nero-black-marble.webp', name: 'Nero Black Marble' },
    { svg: teakSvg, path: 'assets/images/products/tiles/tile-wooden-plank-teak.webp', name: 'Wooden Plank Teak' },
    { svg: graniteSvg, path: 'assets/images/products/tiles/tile-grey-granite-finish.webp', name: 'Grey Granite Finish' },
    { svg: subwaySvg, path: 'assets/images/products/tiles/tile-subway-white-beveled.webp', name: 'Subway White Beveled' },
    { svg: moroccanSvg, path: 'assets/images/products/tiles/tile-moroccan-pattern.webp', name: 'Moroccan Pattern' },
    { svg: parkingSvg, path: 'assets/images/products/tiles/tile-parking-heavy-duty.webp', name: 'Parking Heavy Duty' }
  ];

  for (const item of assets) {
    await sharp(Buffer.from(item.svg))
      .resize(600, 600)
      .webp({ quality: 90 })
      .toFile(item.path);
    console.log(`Generated ${item.name} -> ${item.path} (${fs.statSync(item.path).size} bytes)`);
  }
}

generateAll().catch(console.error);
