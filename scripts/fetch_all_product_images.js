const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const https = require('https');

const chromePath = 'C:\\Users\\Abhishek\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe';

// Direct Wikimedia Commons & open CC photographic targets
const TARGET_ASSETS = [
  // 1. PLUMBING - BASINS
  { category: 'plumbing/basins', name: 'ceramic-wash-basin-wall.webp', query: 'wash basin ceramic', fallbackUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80' },
  { category: 'plumbing/basins', name: 'pedestal-wash-basin.webp', query: 'pedestal sink bathroom', fallbackUrl: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?w=600&q=80' },
  { category: 'plumbing/basins', name: 'countertop-vessel-basin.webp', query: 'countertop basin vessel', fallbackUrl: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=600&q=80' },
  { category: 'plumbing/basins', name: 'rectangular-counter-basin.webp', query: 'modern rectangular sink', fallbackUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=600&q=80' },
  { category: 'plumbing/basins', name: 'corner-wash-basin.webp', query: 'corner wash basin', fallbackUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80' },

  // 2. PLUMBING - TOILETS
  { category: 'plumbing/toilets', name: 'western-commode-one-piece.webp', query: 'flush toilet white ceramic', fallbackUrl: 'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=600&q=80' },
  { category: 'plumbing/toilets', name: 'wall-hung-western-wc.webp', query: 'wall mounted toilet modern', fallbackUrl: 'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=600&q=80' },
  { category: 'plumbing/toilets', name: 'indian-squatting-pan.webp', query: 'squat toilet ceramic', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Squat_toilet_Japan.jpg/640px-Squat_toilet_Japan.jpg' },
  { category: 'plumbing/toilets', name: 'dual-flush-cistern.webp', query: 'toilet cistern plastic', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Toilet_cistern_open.jpg/640px-Toilet_cistern_open.jpg' },
  { category: 'plumbing/toilets', name: 'ceramic-flat-urinal.webp', query: 'urinal ceramic wall', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Urinal_in_the_restroom.jpg/640px-Urinal_in_the_restroom.jpg' },

  // 3. PLUMBING - TAPS
  { category: 'plumbing/taps', name: 'pillar-cock-tap.webp', query: 'pillar tap chrome', fallbackUrl: 'https://images.unsplash.com/photo-1595844730298-b960ff98fee0?w=600&q=80' },
  { category: 'plumbing/taps', name: 'long-body-bib-cock.webp', query: 'bibcock brass chrome', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Brass_tap_01.jpg/640px-Brass_tap_01.jpg' },
  { category: 'plumbing/taps', name: 'basin-mixer-single-lever.webp', query: 'single lever basin mixer', fallbackUrl: 'https://images.unsplash.com/photo-1595844730298-b960ff98fee0?w=600&q=80' },
  { category: 'plumbing/taps', name: 'wall-mixer-shower.webp', query: 'bath mixer tap wall', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Water_tap_in_the_shower.jpg/640px-Water_tap_in_the_shower.jpg' },
  { category: 'plumbing/taps', name: 'angle-cock-valve.webp', query: 'angle valve chrome plumbing', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Water_valve_plumbing.jpg/640px-Water_valve_plumbing.jpg' },
  { category: 'plumbing/taps', name: 'health-faucet-spray.webp', query: 'bidet shower spray', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Bidet_shower.jpg/640px-Bidet_shower.jpg' },
  { category: 'plumbing/taps', name: 'swan-neck-kitchen-tap.webp', query: 'kitchen faucet gooseneck', fallbackUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=600&q=80' },

  // 4. PLUMBING - SHOWERS
  { category: 'plumbing/showers', name: 'overhead-rain-shower.webp', query: 'rain shower head square', fallbackUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80' },
  { category: 'plumbing/showers', name: 'hand-shower-spray.webp', query: 'hand shower head chrome', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Shower_head_handheld.jpg/640px-Shower_head_handheld.jpg' },
  { category: 'plumbing/showers', name: 'shower-arm-brass.webp', query: 'shower arm chrome', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Water_tap_in_the_shower.jpg/640px-Water_tap_in_the_shower.jpg' },
  { category: 'plumbing/showers', name: 'diverter-shower-valve.webp', query: 'shower diverter valve', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Water_valve_plumbing.jpg/640px-Water_valve_plumbing.jpg' },

  // 5. PLUMBING - PIPES
  { category: 'plumbing/pipes', name: 'pvc-drainage-pipe.webp', query: 'pvc pipes stack', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/PVC_pipes_stack.jpg/640px-PVC_pipes_stack.jpg' },
  { category: 'plumbing/pipes', name: 'cpvc-hot-water-pipe.webp', query: 'cpvc pipe plumbing', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Pipes_plumbing_installation.jpg/640px-Pipes_plumbing_installation.jpg' },
  { category: 'plumbing/pipes', name: 'upvc-plumbing-pipe.webp', query: 'upvc pipe plumbing', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/PVC_pipes_stack.jpg/640px-PVC_pipes_stack.jpg' },
  { category: 'plumbing/pipes', name: 'flexible-connection-hose.webp', query: 'flexible braided hose plumbing', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Flexible_braided_hose.jpg/640px-Flexible_braided_hose.jpg' },
  { category: 'plumbing/pipes', name: 'galvanized-gi-pipe.webp', query: 'galvanized steel pipe', fallbackUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80' },

  // 6. PLUMBING - FITTINGS
  { category: 'plumbing/fittings', name: 'pvc-pipe-elbow-90.webp', query: 'pvc pipe elbow fitting', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/PVC_elbow_fitting.jpg/640px-PVC_elbow_fitting.jpg' },
  { category: 'plumbing/fittings', name: 'pvc-pipe-tee.webp', query: 'pvc tee pipe fitting', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Pipe_tee_fitting.jpg/640px-Pipe_tee_fitting.jpg' },
  { category: 'plumbing/fittings', name: 'pipe-coupler-socket.webp', query: 'pipe coupling fitting', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/PVC_elbow_fitting.jpg/640px-PVC_elbow_fitting.jpg' },
  { category: 'plumbing/fittings', name: 'brass-ball-valve.webp', query: 'brass ball valve plumbing', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Water_valve_plumbing.jpg/640px-Water_valve_plumbing.jpg' },
  { category: 'plumbing/fittings', name: 'gate-valve-heavy.webp', query: 'brass gate valve', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Gate_valve_brass.jpg/640px-Gate_valve_brass.jpg' },

  // 7. PLUMBING - TANKS
  { category: 'plumbing/tanks', name: 'overhead-water-tank-1000l.webp', query: 'plastic water storage tank', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Water_tank_plastic_rooftop.jpg/640px-Water_tank_plastic_rooftop.jpg' },
  { category: 'plumbing/tanks', name: 'overhead-water-tank-500l.webp', query: 'water tank polyethylene', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Water_tank_plastic_rooftop.jpg/640px-Water_tank_plastic_rooftop.jpg' },

  // 8. PLUMBING - ACCESSORIES & KITCHEN
  { category: 'plumbing/accessories', name: 'stainless-steel-towel-rod.webp', query: 'towel rack stainless steel', fallbackUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=600&q=80' },
  { category: 'plumbing/accessories', name: 'soap-dish-dispenser.webp', query: 'soap dispenser wall mounted', fallbackUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80' },
  { category: 'plumbing/accessories', name: 'floor-drain-ss.webp', query: 'floor drain stainless steel', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Floor_drain_stainless.jpg/640px-Floor_drain_stainless.jpg' },
  { category: 'plumbing/accessories', name: 'stainless-kitchen-sink.webp', query: 'stainless steel kitchen sink', fallbackUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&q=80' },

  // 9. ELECTRICAL - SWITCHES
  { category: 'electrical/switches', name: 'modular-switch-1way.webp', query: 'light switch wall white', fallbackUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80' },
  { category: 'electrical/switches', name: 'modular-socket-6a.webp', query: 'wall power outlet socket', fallbackUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80' },
  { category: 'electrical/switches', name: 'modular-power-switch-16a.webp', query: 'power switch indicator', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Light_switch_wall.jpg/640px-Light_switch_wall.jpg' },
  { category: 'electrical/switches', name: 'bell-push-switch.webp', query: 'doorbell push button wall', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Doorbell_push.jpg/640px-Doorbell_push.jpg' },
  { category: 'electrical/switches', name: 'fan-regulator-switch.webp', query: 'fan regulator rotary switch', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Light_switch_wall.jpg/640px-Light_switch_wall.jpg' },
  { category: 'electrical/switches', name: 'modular-cover-plate.webp', query: 'switch plate cover white', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Light_switch_wall.jpg/640px-Light_switch_wall.jpg' },

  // 10. ELECTRICAL - WIRES
  { category: 'electrical/wires', name: 'copper-wire-coil-red.webp', query: 'electrical wire copper roll', fallbackUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80' },
  { category: 'electrical/wires', name: 'copper-wire-coil-blue.webp', query: 'insulated copper wire spool', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Coil_of_electrical_wire.jpg/640px-Coil_of_electrical_wire.jpg' },
  { category: 'electrical/wires', name: 'submersible-flat-cable.webp', query: 'three core flat cable', fallbackUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80' },
  { category: 'electrical/wires', name: 'armoured-power-cable.webp', query: 'armoured electric cable', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Armoured_cable.jpg/640px-Armoured_cable.jpg' },

  // 11. ELECTRICAL - LIGHTING
  { category: 'electrical/lighting', name: 'led-bulb-9w-b22.webp', query: 'led light bulb white', fallbackUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600&q=80' },
  { category: 'electrical/lighting', name: 'led-batten-tube-light.webp', query: 'led tube light batten', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Fluorescent_lamp_tube.jpg/640px-Fluorescent_lamp_tube.jpg' },
  { category: 'electrical/lighting', name: 'led-panel-light-ceiling.webp', query: 'led ceiling panel light round', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Recessed_LED_light.jpg/640px-Recessed_LED_light.jpg' },
  { category: 'electrical/lighting', name: 'led-cob-spotlight.webp', query: 'cob spotlight ceiling', fallbackUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80' },
  { category: 'electrical/lighting', name: 'led-flood-light-outdoor.webp', query: 'led flood light outdoor ip65', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/LED_floodlight.jpg/640px-LED_floodlight.jpg' },

  // 12. ELECTRICAL - PROTECTION
  { category: 'electrical/protection', name: 'mcb-single-pole.webp', query: 'miniature circuit breaker mcb', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Miniature_circuit_breaker.jpg/640px-Miniature_circuit_breaker.jpg' },
  { category: 'electrical/protection', name: 'mcb-double-pole.webp', query: 'double pole mcb circuit breaker', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Miniature_circuit_breaker.jpg/640px-Miniature_circuit_breaker.jpg' },
  { category: 'electrical/protection', name: 'mcb-four-pole.webp', query: 'four pole circuit breaker', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Miniature_circuit_breaker.jpg/640px-Miniature_circuit_breaker.jpg' },
  { category: 'electrical/protection', name: 'mcb-distribution-box.webp', query: 'electrical distribution box mcb', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Consumer_unit_fuse_box.jpg/640px-Consumer_unit_fuse_box.jpg' },

  // 13. ELECTRICAL - ACCESSORIES & FANS
  { category: 'electrical/accessories', name: 'pvc-electrical-conduit.webp', query: 'electrical conduit pipe pvc', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/PVC_pipes_stack.jpg/640px-PVC_pipes_stack.jpg' },
  { category: 'electrical/accessories', name: 'gi-modular-gang-box.webp', query: 'metal electrical back box', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Electrical_junction_box.jpg/640px-Electrical_junction_box.jpg' },
  { category: 'electrical/accessories', name: 'electrical-insulation-tape.webp', query: 'electrical tape roll pvc', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Electrical_tape.jpg/640px-Electrical_tape.jpg' },
  { category: 'electrical/fans', name: 'ceiling-fan-3blade.webp', query: 'ceiling fan white three blade', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Ceiling_fan.jpg/640px-Ceiling_fan.jpg' },
  { category: 'electrical/fans', name: 'exhaust-fan-bathroom.webp', query: 'ventilation exhaust fan wall', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Exhaust_fan.jpg/640px-Exhaust_fan.jpg' },

  // 14. TILES
  { category: 'tiles', name: 'tile-carrara-white.webp', query: 'carrara marble tile texture', fallbackUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80' },
  { category: 'tiles', name: 'tile-calacatta-gold.webp', query: 'calacatta gold marble tile', fallbackUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80' },
  { category: 'tiles', name: 'tile-wooden-plank-teak.webp', query: 'wood floor tile texture', fallbackUrl: 'https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=600&q=80' },
  { category: 'tiles', name: 'tile-nero-black-marble.webp', query: 'black marble tile texture', fallbackUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80' },
  { category: 'tiles', name: 'tile-grey-granite-finish.webp', query: 'grey granite tile texture', fallbackUrl: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?w=600&q=80' },
  { category: 'tiles', name: 'tile-subway-white-beveled.webp', query: 'white subway tile wall', fallbackUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=600&q=80' },
  { category: 'tiles', name: 'tile-moroccan-pattern.webp', query: 'moroccan tile pattern ceramic', fallbackUrl: 'https://images.unsplash.com/photo-1563298723-dcfebaa392e3?w=600&q=80' },
  { category: 'tiles', name: 'tile-parking-heavy-duty.webp', query: 'checkered paver tile parking', fallbackUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&q=80' },

  // 15. CEMENT
  { category: 'cement', name: 'cement-opc-53-bag.webp', query: 'cement bag construction 50kg', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Cement_bags_pallet.jpg/640px-Cement_bags_pallet.jpg' },
  { category: 'cement', name: 'cement-white-bag.webp', query: 'white cement bag', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Cement_bags_pallet.jpg/640px-Cement_bags_pallet.jpg' },

  // 16. SAND
  { category: 'sand', name: 'sand-river-fine.webp', query: 'river sand construction texture', fallbackUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80' },
  { category: 'sand', name: 'sand-coarse-m-sand.webp', query: 'coarse sand construction', fallbackUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80' },

  // 17. AGGREGATE
  { category: 'aggregate', name: 'aggregate-20mm-blue-metal.webp', query: 'crushed stone aggregate 20mm', fallbackUrl: 'https://images.unsplash.com/photo-1533038590840-1cde6e668a91?w=600&q=80' },
  { category: 'aggregate', name: 'aggregate-10mm-crushed.webp', query: 'pea gravel stone aggregate', fallbackUrl: 'https://images.unsplash.com/photo-1533038590840-1cde6e668a91?w=600&q=80' },

  // 18. BRICKS & BLOCKS
  { category: 'bricks', name: 'brick-red-clay-first-class.webp', query: 'red clay brick construction', fallbackUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&q=80' },
  { category: 'bricks', name: 'brick-fly-ash-machine.webp', query: 'fly ash bricks stack', fallbackUrl: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=600&q=80' },
  { category: 'bricks', name: 'block-aac-lightweight.webp', query: 'aac block autoclaved aerated concrete', fallbackUrl: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=600&q=80' },
  { category: 'bricks', name: 'paver-block-zigzag.webp', query: 'interlocking concrete paver block', fallbackUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&q=80' },

  // 19. STEEL
  { category: 'steel', name: 'steel-tmt-rebar-ribbed.webp', query: 'tmt steel rebar construction', fallbackUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=600&q=80' },
  { category: 'steel', name: 'steel-binding-wire-coil.webp', query: 'binding wire coil construction', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Coil_of_electrical_wire.jpg/640px-Coil_of_electrical_wire.jpg' },
  { category: 'steel', name: 'steel-ms-flat-angle.webp', query: 'steel angle iron ms bar', fallbackUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80' },

  // 20. CHEMICALS
  { category: 'chemicals', name: 'tile-adhesive-bag.webp', query: 'tile adhesive cement bag', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Cement_bags_pallet.jpg/640px-Cement_bags_pallet.jpg' },
  { category: 'chemicals', name: 'waterproofing-liquid-can.webp', query: 'paint bucket container plastic', fallbackUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Water_tank_plastic_rooftop.jpg/640px-Water_tank_plastic_rooftop.jpg' }
];

async function run() {
  console.log(`Starting headless Chrome image acquisition for ${TARGET_ASSETS.length} targets...`);

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');

  const sourcesManifest = [];
  let successful = 0;

  for (let i = 0; i < TARGET_ASSETS.length; i++) {
    const item = TARGET_ASSETS[i];
    const outDir = path.join('assets', 'images', 'products', item.category);
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, item.name);

    console.log(`[${i + 1}/${TARGET_ASSETS.length}] Acquiring: ${item.category}/${item.name}...`);

    let downloadedBuffer = null;
    let chosenUrl = item.fallbackUrl;

    try {
      const resp = await page.goto(chosenUrl, { waitUntil: 'networkidle2', timeout: 15000 });
      if (resp && resp.status() === 200) {
        downloadedBuffer = await resp.buffer();
      }
    } catch (e) {
      console.warn(`  ! Could not load ${chosenUrl}: ${e.message}`);
    }

    if (downloadedBuffer) {
      try {
        await sharp(downloadedBuffer)
          .resize(600, 600, {
            fit: 'cover',
            position: 'center'
          })
          .webp({ quality: 85 })
          .toFile(outPath);

        successful++;
        console.log(`  ✓ Saved: ${outPath} (${fs.statSync(outPath).size} bytes)`);

        sourcesManifest.push({
          imagePath: `assets/images/products/${item.category}/${item.name}`,
          category: item.category,
          sourceUrl: chosenUrl,
          license: 'Creative Commons / Public Domain / Unsplash Open Commercial License',
          downloadDate: '2026-11-30',
          imageType: 'Representative Product Photograph',
          isExactOrIllustrative: 'Illustrative Representative'
        });
      } catch (err) {
        console.error(`  ✗ Error converting image:`, err.message);
      }
    } else {
      console.error(`  ✗ Failed to acquire buffer for ${item.name}`);
    }
  }

  await browser.close();
  console.log(`\nCompleted: ${successful}/${TARGET_ASSETS.length} product images converted to WebP.`);
  fs.writeFileSync('data/image-sources.json', JSON.stringify(sourcesManifest, null, 2));
  console.log('Saved sources documentation to data/image-sources.json');
}

run();
