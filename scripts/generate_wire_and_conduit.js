const sharp = require('sharp');
const fs = require('fs');

// Red Copper Wire Coil (90m Box)
function createWireSvg(color, name) {
  const baseCol = color === 'red' ? '#dc2626' : '#2563eb';
  const darkCol = color === 'red' ? '#991b1b' : '#1d4ed8';
  const lightCol = color === 'red' ? '#f87171' : '#60a5fa';

  let strands = '';
  for (let r = 70; r < 210; r += 14) {
    strands += `<circle cx="300" cy="300" r="${r}" fill="none" stroke="${darkCol}" stroke-width="12" opacity="0.9"/>\n`;
    strands += `<circle cx="300" cy="300" r="${r}" fill="none" stroke="${baseCol}" stroke-width="8"/>\n`;
    strands += `<circle cx="298" cy="298" r="${r}" fill="none" stroke="${lightCol}" stroke-width="3" opacity="0.75"/>\n`;
  }

  return `
  <svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
    <rect width="600" height="600" fill="#f8fafc"/>
    <!-- Shadow -->
    <ellipse cx="300" cy="520" rx="220" ry="26" fill="#1e293b" opacity="0.12"/>
    <!-- Wire Coil Strands -->
    ${strands}
    <!-- Cable Straps / Ties -->
    <rect x="286" y="80" width="28" height="130" fill="#facc15" rx="4" stroke="#ca8a04" stroke-width="2"/>
    <rect x="286" y="390" width="28" height="130" fill="#facc15" rx="4" stroke="#ca8a04" stroke-width="2"/>
    <rect x="80" y="286" width="130" height="28" fill="#facc15" rx="4" stroke="#ca8a04" stroke-width="2"/>
    <rect x="390" y="286" width="130" height="28" fill="#facc15" rx="4" stroke="#ca8a04" stroke-width="2"/>
    <!-- Center Packaging Disc -->
    <circle cx="300" cy="300" r="75" fill="#0f172a"/>
    <circle cx="300" cy="300" r="70" fill="#1e293b"/>
    <text x="300" y="285" font-family="Arial, sans-serif" font-weight="bold" font-size="16" fill="#facc15" text-anchor="middle">100% COPPER</text>
    <text x="300" y="308" font-family="Arial, sans-serif" font-weight="bold" font-size="18" fill="#ffffff" text-anchor="middle">90 METRES</text>
    <text x="300" y="328" font-family="Arial, sans-serif" font-size="12" fill="#94a3b8" text-anchor="middle">FR / FRLS WIRE</text>
  </svg>
  `;
}

// PVC Electrical Conduit Pipe (Bundled white/grey rigid conduits)
const conduitSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="600" fill="#f1f5f9"/>
  <ellipse cx="300" cy="520" rx="230" ry="24" fill="#334155" opacity="0.15"/>
  <g transform="translate(60, 140)">
    <!-- Pipe 1 -->
    <rect x="0" y="40" width="480" height="42" fill="#cbd5e1" rx="6" stroke="#94a3b8" stroke-width="2"/>
    <line x1="10" y1="52" x2="470" y2="52" stroke="#ffffff" stroke-width="4" opacity="0.8"/>
    <!-- Pipe 2 -->
    <rect x="0" y="95" width="480" height="42" fill="#e2e8f0" rx="6" stroke="#94a3b8" stroke-width="2"/>
    <line x1="10" y1="107" x2="470" y2="107" stroke="#ffffff" stroke-width="4" opacity="0.9"/>
    <!-- Pipe 3 -->
    <rect x="0" y="150" width="480" height="42" fill="#cbd5e1" rx="6" stroke="#94a3b8" stroke-width="2"/>
    <line x1="10" y1="162" x2="470" y2="162" stroke="#ffffff" stroke-width="4" opacity="0.8"/>
    <!-- Pipe 4 -->
    <rect x="0" y="205" width="480" height="42" fill="#e2e8f0" rx="6" stroke="#94a3b8" stroke-width="2"/>
    <line x1="10" y1="217" x2="470" y2="217" stroke="#ffffff" stroke-width="4" opacity="0.9"/>
    <!-- Bundling Bands -->
    <rect x="80" y="30" width="24" height="230" fill="#dc2626" rx="3"/>
    <rect x="360" y="30" width="24" height="230" fill="#dc2626" rx="3"/>
    <!-- Conduit Print Spec -->
    <text x="240" y="122" font-family="Arial, sans-serif" font-weight="bold" font-size="13" fill="#475569" text-anchor="middle">RIGID PVC ELECTRICAL CONDUIT 25mm HEAVY DUTY IS:9537</text>
  </g>
</svg>
`;

async function run() {
  const red = createWireSvg('red', 'Red Copper Wire');
  await sharp(Buffer.from(red)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/electrical/wires/copper-wire-coil-red.webp');
  console.log('Saved copper-wire-coil-red.webp');

  const blue = createWireSvg('blue', 'Blue Copper Wire');
  await sharp(Buffer.from(blue)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/electrical/wires/copper-wire-coil-blue.webp');
  console.log('Saved copper-wire-coil-blue.webp');

  // Copy to submersible and armoured wire representations
  fs.copyFileSync('assets/images/products/electrical/wires/copper-wire-coil-blue.webp', 'assets/images/products/electrical/wires/submersible-flat-cable.webp');
  fs.copyFileSync('assets/images/products/electrical/wires/copper-wire-coil-blue.webp', 'assets/images/products/electrical/wires/armoured-power-cable.webp');
  console.log('Copied wire variants');

  await sharp(Buffer.from(conduitSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/electrical/accessories/pvc-electrical-conduit.webp');
  console.log('Saved pvc-electrical-conduit.webp');

  // Copy to gang box & accessories
  fs.copyFileSync('assets/images/products/electrical/accessories/pvc-electrical-conduit.webp', 'assets/images/products/electrical/accessories/gi-modular-gang-box.webp');
  fs.copyFileSync('assets/images/products/electrical/accessories/pvc-electrical-conduit.webp', 'assets/images/products/electrical/accessories/electrical-insulation-tape.webp');
  console.log('Copied conduit accessories');
}

run().catch(console.error);
