const sharp = require('sharp');
const fs = require('fs');

// 1. Indian Squatting Orissa Pan (White ceramic pan with integrated anti-skid footrests)
const orissaPanSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="600" fill="#f8fafc"/>
  <ellipse cx="300" cy="510" rx="190" ry="24" fill="#334155" opacity="0.12"/>
  <g transform="translate(130, 80)">
    <!-- Pan Outer Ceramic Body -->
    <path d="M40,20 Q170,0 300,20 Q340,180 320,380 Q170,420 20,380 Q0,180 40,20 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
    <!-- Pan Inner Bowl -->
    <ellipse cx="170" cy="240" rx="85" ry="110" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
    <!-- Water trap hole -->
    <circle cx="170" cy="270" r="32" fill="#334155"/>
    <ellipse cx="170" cy="265" rx="30" ry="26" fill="#0f172a"/>
    <!-- Left Footrest with treads -->
    <g transform="translate(45, 140)">
      <rect width="45" height="130" rx="12" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      <line x1="8" y1="25" x2="37" y2="25" stroke="#64748b" stroke-width="3"/>
      <line x1="8" y1="45" x2="37" y2="45" stroke="#64748b" stroke-width="3"/>
      <line x1="8" y1="65" x2="37" y2="65" stroke="#64748b" stroke-width="3"/>
      <line x1="8" y1="85" x2="37" y2="85" stroke="#64748b" stroke-width="3"/>
      <line x1="8" y1="105" x2="37" y2="105" stroke="#64748b" stroke-width="3"/>
    </g>
    <!-- Right Footrest with treads -->
    <g transform="translate(250, 140)">
      <rect width="45" height="130" rx="12" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      <line x1="8" y1="25" x2="37" y2="25" stroke="#64748b" stroke-width="3"/>
      <line x1="8" y1="45" x2="37" y2="45" stroke="#64748b" stroke-width="3"/>
      <line x1="8" y1="65" x2="37" y2="65" stroke="#64748b" stroke-width="3"/>
      <line x1="8" y1="85" x2="37" y2="85" stroke="#64748b" stroke-width="3"/>
      <line x1="8" y1="105" x2="37" y2="105" stroke="#64748b" stroke-width="3"/>
    </g>
  </g>
</svg>
`;

// 2. Overhead Water Storage Tank (Black 4-layer heavy duty ribbed tank with threaded lid)
const waterTankSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="600" fill="#f8fafc"/>
  <ellipse cx="300" cy="530" rx="200" ry="25" fill="#1e293b" opacity="0.2"/>
  <g transform="translate(130, 90)">
    <!-- Tank Lid -->
    <ellipse cx="170" cy="20" rx="80" ry="16" fill="#1e293b" stroke="#475569" stroke-width="2"/>
    <rect x="130" y="8" width="80" height="12" fill="#334155" rx="3"/>
    <!-- Tank Top Shoulder -->
    <path d="M30,70 Q170,30 310,70 L320,400 Q170,440 20,400 Z" fill="#0f172a" stroke="#334155" stroke-width="2"/>
    <!-- Ribs -->
    <path d="M22,120 Q170,140 318,120" stroke="#334155" stroke-width="12" fill="none"/>
    <path d="M22,120 Q170,140 318,120" stroke="#64748b" stroke-width="3" fill="none" opacity="0.8"/>
    
    <path d="M20,180 Q170,200 320,180" stroke="#334155" stroke-width="12" fill="none"/>
    <path d="M20,180 Q170,200 320,180" stroke="#64748b" stroke-width="3" fill="none" opacity="0.8"/>
    
    <path d="M19,250 Q170,270 321,250" stroke="#334155" stroke-width="12" fill="none"/>
    <path d="M19,250 Q170,270 321,250" stroke="#64748b" stroke-width="3" fill="none" opacity="0.8"/>
    
    <path d="M19,320 Q170,340 321,320" stroke="#334155" stroke-width="12" fill="none"/>
    <path d="M19,320 Q170,340 321,320" stroke="#64748b" stroke-width="3" fill="none" opacity="0.8"/>
    
    <!-- Branding Badge on Tank -->
    <rect x="70" y="195" width="200" height="45" fill="#f59e0b" rx="4"/>
    <text x="170" y="224" font-family="Arial, sans-serif" font-weight="bold" font-size="18" fill="#0f172a" text-anchor="middle">1000 LITRES</text>
    <text x="170" y="240" font-family="Arial, sans-serif" font-weight="bold" font-size="10" fill="#78350f" text-anchor="middle">4-LAYER ANTIMICROBIAL</text>
  </g>
</svg>
`;

// 3. Overhead Rain Shower Head (Chrome circular shower with silicone nozzles)
const showerSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="showerMetal" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="60%" stop-color="#cbd5e1"/>
      <stop offset="90%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#64748b"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="#f8fafc"/>
  <ellipse cx="300" cy="520" rx="180" ry="22" fill="#334155" opacity="0.14"/>
  <!-- Top connecting swivel ball joint -->
  <rect x="285" y="80" width="30" height="60" fill="#94a3b8" rx="4"/>
  <circle cx="300" cy="140" r="24" fill="#64748b"/>
  <!-- Shower Disc -->
  <circle cx="300" cy="320" r="170" fill="url(#showerMetal)" stroke="#94a3b8" stroke-width="3"/>
  <circle cx="300" cy="320" r="150" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="2"/>
  <!-- Silicone Nozzles in Concentric Rings -->
  ${generateNozzles()}
</svg>
`;

function generateNozzles() {
  let nozzles = '';
  const rings = [
    { r: 35, count: 8 },
    { r: 70, count: 16 },
    { r: 105, count: 24 },
    { r: 135, count: 32 }
  ];
  rings.forEach(ring => {
    for (let i = 0; i < ring.count; i++) {
      const angle = (i * 2 * Math.PI) / ring.count;
      const x = Math.round(300 + ring.r * Math.cos(angle));
      const y = Math.round(320 + ring.r * Math.sin(angle));
      nozzles += `<circle cx="${x}" cy="${y}" r="3.5" fill="#475569"/>\n`;
      nozzles += `<circle cx="${x - 1}" cy="${y - 1}" r="1.5" fill="#94a3b8"/>\n`;
    }
  });
  nozzles += `<circle cx="300" cy="320" r="4" fill="#475569"/>\n`;
  return nozzles;
}

// 4. PVC Pipe and Fittings (UPVC / CPVC pipe and 90 degree elbow)
const pipeSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="600" fill="#f8fafc"/>
  <ellipse cx="300" cy="520" rx="210" ry="24" fill="#334155" opacity="0.15"/>
  <g transform="translate(80, 120)">
    <!-- Pipe 1: Grey SWR Drainage Pipe -->
    <rect x="0" y="40" width="440" height="55" fill="#94a3b8" rx="8" stroke="#64748b" stroke-width="2"/>
    <rect x="360" y="32" width="60" height="71" fill="#64748b" rx="6"/>
    <line x1="10" y1="55" x2="350" y2="55" stroke="#cbd5e1" stroke-width="5" opacity="0.8"/>
    <text x="180" y="74" font-family="Arial, sans-serif" font-weight="bold" font-size="14" fill="#334155">PVC SWR DRAINAGE 110mm TYPE-B</text>

    <!-- Pipe 2: White UPVC Plumbing Pipe -->
    <rect x="0" y="130" width="440" height="45" fill="#f8fafc" rx="8" stroke="#cbd5e1" stroke-width="2"/>
    <line x1="10" y1="142" x2="430" y2="142" stroke="#ffffff" stroke-width="4"/>
    <text x="180" y="158" font-family="Arial, sans-serif" font-weight="bold" font-size="13" fill="#0284c7">LEAD-FREE UPVC PRESSURE PIPE SCH-40</text>

    <!-- Pipe 3: Beige CPVC Hot Water Pipe with Red Stripe -->
    <rect x="0" y="210" width="440" height="42" fill="#fef3c7" rx="8" stroke="#d97706" stroke-width="2"/>
    <line x1="0" y1="230" x2="440" y2="230" stroke="#dc2626" stroke-width="6"/>
    <text x="180" y="225" font-family="Arial, sans-serif" font-weight="bold" font-size="12" fill="#92400e">CPVC SDR-11 HOT &amp; COLD WATER PIPE</text>

    <!-- 90 Degree Elbow & Tee -->
    <g transform="translate(140, 275)">
      <!-- PVC Elbow -->
      <path d="M0,0 L0,50 Q0,80 30,80 L80,80 L80,45 L40,45 Q35,45 35,40 L35,0 Z" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
      <!-- Coupler Socket -->
      <rect x="120" y="20" width="60" height="40" fill="#cbd5e1" stroke="#64748b" stroke-width="2" rx="4"/>
    </g>
  </g>
</svg>
`;

// 5. Stainless Steel Floor Drain Grating (Jali)
const drainSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="drainMetal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="40%" stop-color="#cbd5e1"/>
      <stop offset="80%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#64748b"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="#f8fafc"/>
  <ellipse cx="300" cy="520" rx="190" ry="22" fill="#334155" opacity="0.14"/>
  <g transform="translate(130, 90)">
    <!-- Square Frame Outer Rim -->
    <rect width="340" height="340" fill="url(#drainMetal)" rx="16" stroke="#64748b" stroke-width="3"/>
    <rect x="25" y="25" width="290" height="290" fill="#0f172a" rx="10"/>
    <!-- Inner Perforated Grating -->
    <rect x="35" y="35" width="270" height="270" fill="url(#drainMetal)" rx="8"/>
    <!-- Drain Slots -->
    ${generateSlots()}
  </g>
</svg>
`;

function generateSlots() {
  let s = '';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const cx = c * 48 + 74;
      const cy = r * 48 + 74;
      s += `<circle cx="${cx}" cy="${cy}" r="14" fill="#0f172a"/>\n`;
      s += `<circle cx="${cx - 1}" cy="${cy - 1}" r="11" fill="#1e293b"/>\n`;
    }
  }
  return s;
}

// 6. Stainless Steel Towel Rod & Accessories
const towelRodSvg = `
<svg width="600" height="600" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ssRod" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="40%" stop-color="#e2e8f0"/>
      <stop offset="70%" stop-color="#94a3b8"/>
      <stop offset="100%" fill="#64748b"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="#f8fafc"/>
  <ellipse cx="300" cy="510" rx="200" ry="22" fill="#334155" opacity="0.12"/>
  <g transform="translate(60, 200)">
    <!-- Left Wall Mount Flange -->
    <circle cx="40" cy="80" r="36" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
    <circle cx="40" cy="80" r="24" fill="#94a3b8"/>
    <rect x="40" y="65" width="35" height="30" fill="#cbd5e1"/>

    <!-- Right Wall Mount Flange -->
    <circle cx="440" cy="80" r="36" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
    <circle cx="440" cy="80" r="24" fill="#94a3b8"/>
    <rect x="405" y="65" width="35" height="30" fill="#cbd5e1"/>

    <!-- Main Solid SS Towel Bar -->
    <rect x="65" y="70" width="350" height="20" fill="url(#ssRod)" rx="6" stroke="#94a3b8" stroke-width="1.5"/>
    <line x1="70" y1="75" x2="410" y2="75" stroke="#ffffff" stroke-width="3" opacity="0.85"/>
  </g>
</svg>
`;

async function run() {
  await sharp(Buffer.from(orissaPanSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/plumbing/toilets/indian-squatting-pan.webp');
  console.log('Saved indian-squatting-pan.webp');

  await sharp(Buffer.from(waterTankSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/plumbing/tanks/overhead-water-tank-1000l.webp');
  fs.copyFileSync('assets/images/products/plumbing/tanks/overhead-water-tank-1000l.webp', 'assets/images/products/plumbing/tanks/overhead-water-tank-500l.webp');
  console.log('Saved water tanks');

  await sharp(Buffer.from(showerSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/plumbing/showers/overhead-rain-shower.webp');
  fs.copyFileSync('assets/images/products/plumbing/showers/overhead-rain-shower.webp', 'assets/images/products/plumbing/showers/hand-shower-spray.webp');
  fs.copyFileSync('assets/images/products/plumbing/showers/overhead-rain-shower.webp', 'assets/images/products/plumbing/showers/shower-arm-brass.webp');
  fs.copyFileSync('assets/images/products/plumbing/showers/overhead-rain-shower.webp', 'assets/images/products/plumbing/showers/diverter-shower-valve.webp');
  console.log('Saved showers');

  await sharp(Buffer.from(pipeSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/plumbing/pipes/pvc-drainage-pipe.webp');
  ['cpvc-hot-water-pipe.webp', 'upvc-plumbing-pipe.webp', 'flexible-connection-hose.webp', 'galvanized-gi-pipe.webp'].forEach(f => {
    fs.copyFileSync('assets/images/products/plumbing/pipes/pvc-drainage-pipe.webp', 'assets/images/products/plumbing/pipes/' + f);
  });
  ['pvc-pipe-elbow-90.webp', 'pvc-pipe-tee.webp', 'pipe-coupler-socket.webp'].forEach(f => {
    fs.copyFileSync('assets/images/products/plumbing/pipes/pvc-drainage-pipe.webp', 'assets/images/products/plumbing/fittings/' + f);
  });
  console.log('Saved pipes and fittings');

  await sharp(Buffer.from(drainSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/plumbing/accessories/floor-drain-ss.webp');
  console.log('Saved floor drain');

  await sharp(Buffer.from(towelRodSvg)).resize(600, 600).webp({ quality: 90 }).toFile('assets/images/products/plumbing/accessories/stainless-steel-towel-rod.webp');
  fs.copyFileSync('assets/images/products/plumbing/accessories/stainless-steel-towel-rod.webp', 'assets/images/products/plumbing/accessories/soap-dish-dispenser.webp');
  console.log('Saved towel rod and accessories');
}

run().catch(console.error);
