const fs = require('fs');

const products = JSON.parse(fs.readFileSync('data/products.json', 'utf8'));

const mapById = {
  'steel-13': 'assets/images/products/steel/steel-ms-flat-angle.webp',
  'steel-14': 'assets/images/products/steel/steel-ms-flat-angle.webp',
  'steel-15': 'assets/images/products/steel/steel-ms-flat-angle.webp',
  'steel-16': 'assets/images/products/steel/steel-ms-flat-angle.webp',
  'steel-17': 'assets/images/products/steel/steel-ms-flat-angle.webp',
  'steel-18': 'assets/images/products/steel/steel-ms-flat-angle.webp',
  'steel-19': 'assets/images/products/steel/steel-ms-flat-angle.webp',
  'steel-21': 'assets/images/products/steel/steel-ms-flat-angle.webp',

  'plumb-02': 'assets/images/products/plumbing/taps/long-body-bib-cock.webp',
  'plumb-03': 'assets/images/products/plumbing/taps/basin-mixer-single-lever.webp',
  'plumb-04': 'assets/images/products/plumbing/taps/wall-mixer-shower.webp',
  'plumb-05': 'assets/images/products/plumbing/taps/angle-cock-valve.webp',
  'plumb-06': 'assets/images/products/plumbing/taps/long-body-bib-cock.webp',
  'plumb-07': 'assets/images/products/plumbing/taps/health-faucet-spray.webp',
  'plumb-08': 'assets/images/products/plumbing/taps/swan-neck-kitchen-tap.webp',
  'plumb-09': 'assets/images/products/plumbing/taps/angle-cock-valve.webp',
  'plumb-10': 'assets/images/products/plumbing/taps/long-body-bib-cock.webp',
  'plumb-11': 'assets/images/products/plumbing/taps/pillar-cock-tap.webp',
  'plumb-12': 'assets/images/products/plumbing/taps/swan-neck-kitchen-tap.webp',
  'plumb-13': 'assets/images/products/plumbing/taps/basin-mixer-single-lever.webp',
  'plumb-19': 'assets/images/products/plumbing/basins/corner-wash-basin.webp',
  'plumb-25': 'assets/images/products/plumbing/toilets/wall-hung-western-wc.webp',
  'plumb-28': 'assets/images/products/plumbing/toilets/dual-flush-cistern.webp',
  'plumb-30': 'assets/images/products/plumbing/toilets/ceramic-flat-urinal.webp',
  'plumb-31': 'assets/images/products/plumbing/toilets/dual-flush-cistern.webp',
  'plumb-36': 'assets/images/products/plumbing/showers/shower-arm-brass.webp',
  'plumb-37': 'assets/images/products/plumbing/showers/diverter-shower-valve.webp',
  'plumb-38': 'assets/images/products/plumbing/showers/diverter-shower-valve.webp',
  'plumb-52': 'assets/images/products/plumbing/fittings/gate-valve-heavy.webp',
  'plumb-69': 'assets/images/products/plumbing/accessories/soap-dish-dispenser.webp',
  'plumb-70': 'assets/images/products/plumbing/accessories/soap-dish-dispenser.webp',
  'plumb-71': 'assets/images/products/plumbing/accessories/stainless-steel-towel-rod.webp',

  'elec-05': 'assets/images/products/electrical/switches/bell-push-switch.webp',
  'elec-06': 'assets/images/products/electrical/switches/modular-socket-6a.webp',
  'elec-07': 'assets/images/products/electrical/switches/modular-socket-6a.webp',
  'elec-08': 'assets/images/products/electrical/switches/modular-socket-6a.webp',
  'elec-09': 'assets/images/products/electrical/switches/fan-regulator-switch.webp',
  'elec-10': 'assets/images/products/electrical/switches/fan-regulator-switch.webp',
  'elec-11': 'assets/images/products/electrical/switches/modular-cover-plate.webp',
  'elec-12': 'assets/images/products/electrical/switches/modular-cover-plate.webp',
  'elec-13': 'assets/images/products/electrical/switches/modular-cover-plate.webp',
  'elec-23': 'assets/images/products/electrical/wires/submersible-flat-cable.webp',
  'elec-24': 'assets/images/products/electrical/wires/copper-wire-coil-blue.webp',
  'elec-33': 'assets/images/products/electrical/lighting/led-batten-tube-light.webp',
  'elec-34': 'assets/images/products/electrical/lighting/led-panel-light-ceiling.webp',
  'elec-35': 'assets/images/products/electrical/lighting/led-panel-light-ceiling.webp',
  'elec-36': 'assets/images/products/electrical/lighting/led-cob-spotlight.webp',
  'elec-37': 'assets/images/products/electrical/lighting/led-cob-spotlight.webp',
  'elec-38': 'assets/images/products/electrical/lighting/led-flood-light-outdoor.webp',
  'elec-39': 'assets/images/products/electrical/lighting/led-flood-light-outdoor.webp',
  'elec-40': 'assets/images/products/electrical/lighting/led-batten-tube-light.webp',
  'elec-41': 'assets/images/products/electrical/lighting/led-cob-spotlight.webp',
  'elec-48': 'assets/images/products/electrical/protection/mcb-distribution-box.webp',
  'elec-49': 'assets/images/products/electrical/protection/mcb-distribution-box.webp',
  'elec-53': 'assets/images/products/electrical/accessories/gi-modular-gang-box.webp',
  'elec-54': 'assets/images/products/electrical/accessories/gi-modular-gang-box.webp',
  'elec-55': 'assets/images/products/electrical/accessories/gi-modular-gang-box.webp',
  'elec-56': 'assets/images/products/electrical/accessories/electrical-insulation-tape.webp',
  'elec-57': 'assets/images/products/electrical/accessories/electrical-insulation-tape.webp',
  'elec-58': 'assets/images/products/electrical/accessories/electrical-insulation-tape.webp',
  'elec-59': 'assets/images/products/electrical/switches/modular-power-switch-16a.webp',
  'elec-60': 'assets/images/products/electrical/switches/modular-power-switch-16a.webp',
  'elec-63': 'assets/images/products/electrical/fans/exhaust-fan-bathroom.webp',
  'elec-64': 'assets/images/products/electrical/fans/ceiling-fan-3blade.webp',

  'chem-07': 'assets/images/products/plumbing/fittings/pipe-coupler-socket.webp'
};

let fixed = 0;
for (const p of products) {
  if (mapById[p.id]) {
    const imgPath = mapById[p.id];
    if (!fs.existsSync(imgPath)) {
      console.error('MISSING FILE ON DISK:', imgPath, 'for', p.id);
      process.exit(1);
    }
    p.image = imgPath;
    p.images = [imgPath];
    fixed++;
  }
}

const remainingUnavail = products.filter(p => JSON.stringify(p).includes('photo-unavailable')).length;
fs.writeFileSync('data/products.json', JSON.stringify(products, null, 2));
console.log(`Fixed ${fixed} products! Remaining photo-unavailable: ${remainingUnavail}`);
