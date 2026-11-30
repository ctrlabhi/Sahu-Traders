const fs = require('fs');
const path = require('path');

const brandsDir = path.resolve('assets/images/brands');
if (!fs.existsSync(brandsDir)) fs.mkdirSync(brandsDir, { recursive: true });

const simpoloSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 50" width="220" height="50">
  <g fill="#03132C">
    <circle cx="24" cy="25" r="18" fill="none" stroke="#03132C" stroke-width="4.5"/>
    <path d="M24 14 A 11 11 0 0 1 24 36 A 7 7 0 0 0 24 22 A 4 4 0 0 1 24 14 Z" fill="#03132C"/>
    <text x="52" y="32" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="800" letter-spacing="-0.5">Simpolo</text>
    <circle cx="158" cy="15" r="2.5" fill="none" stroke="#03132C" stroke-width="0.8"/>
    <text x="157" y="17" font-family="Arial" font-size="4" font-weight="bold" text-anchor="middle">R</text>
    <text x="53" y="44" font-family="Arial, Helvetica, sans-serif" font-size="8.5" font-weight="500" letter-spacing="3" fill="#64748B">TILES &amp; BATHWARE</text>
  </g>
</svg>`;

const ultratechSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 50" width="200" height="50">
  <rect x="4" y="6" width="192" height="38" rx="4" fill="#FFC700" stroke="#E5A800" stroke-width="1.5"/>
  <text x="100" y="27" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="900" font-style="italic" fill="#000000" text-anchor="middle" letter-spacing="0.5">UltraTech</text>
  <rect x="60" y="30" width="80" height="10" rx="2" fill="#D32F2F"/>
  <text x="100" y="38" font-family="Arial, Helvetica, sans-serif" font-size="8" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="2">CEMENT</text>
</svg>`;

const varmoraSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 50" width="200" height="50">
  <g fill="#D81B60">
    <path d="M30 18 Q26 12 30 6 Q34 12 30 18 Z" fill="#D81B60"/>
    <path d="M30 18 Q24 22 18 18 Q24 14 30 18 Z" fill="#E91E63"/>
    <path d="M30 18 Q36 22 42 18 Q36 14 30 18 Z" fill="#E91E63"/>
    <circle cx="30" cy="18" r="3" fill="#FFEB3B"/>
    <text x="50" y="27" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800" letter-spacing="1.5" fill="#C2185B">VARMORA</text>
    <text x="51" y="41" font-family="Arial, Helvetica, sans-serif" font-size="8" font-weight="600" letter-spacing="2.5" fill="#64748B">TILES • BATHWARE</text>
  </g>
</svg>`;

const kajariaSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 50" width="180" height="50">
  <text x="90" y="33" font-family="'Trebuchet MS', Arial, sans-serif" font-size="28" font-weight="bold" font-style="italic" fill="#0B4D9C" text-anchor="middle" letter-spacing="1">Kajaria</text>
</svg>`;

const ceraSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 50" width="160" height="50">
  <text x="80" y="34" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="900" fill="#0072CE" text-anchor="middle" letter-spacing="3">CERA</text>
</svg>`;

const hindwareSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 50" width="180" height="50">
  <text x="90" y="33" font-family="'Century Gothic', Arial, sans-serif" font-size="26" font-weight="bold" fill="#D32F2F" text-anchor="middle" letter-spacing="-0.5">hindware</text>
</svg>`;

fs.writeFileSync(path.join(brandsDir, 'simpolo.svg'), simpoloSvg);
fs.writeFileSync(path.join(brandsDir, 'ultratech.svg'), ultratechSvg);
fs.writeFileSync(path.join(brandsDir, 'varmora.svg'), varmoraSvg);
fs.writeFileSync(path.join(brandsDir, 'kajaria.svg'), kajariaSvg);
fs.writeFileSync(path.join(brandsDir, 'cera.svg'), ceraSvg);
fs.writeFileSync(path.join(brandsDir, 'hindware.svg'), hindwareSvg);

console.log('Brand SVGs created in', brandsDir);
