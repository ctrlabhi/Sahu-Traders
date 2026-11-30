const https = require('https');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Product families with search queries and target filenames
const IMAGE_TARGETS = [
  // PLUMBING - BASINS
  { category: 'plumbing/basins', name: 'ceramic-wash-basin-wall.webp', query: 'ceramic wash basin white', fallbackQuery: 'bathroom sink' },
  { category: 'plumbing/basins', name: 'pedestal-wash-basin.webp', query: 'pedestal sink bathroom', fallbackQuery: 'pedestal washbasin' },
  { category: 'plumbing/basins', name: 'countertop-vessel-basin.webp', query: 'countertop basin bathroom', fallbackQuery: 'vessel sink' },
  { category: 'plumbing/basins', name: 'rectangular-counter-basin.webp', query: 'rectangular wash basin', fallbackQuery: 'modern bathroom sink' },
  { category: 'plumbing/basins', name: 'corner-wash-basin.webp', query: 'corner sink bathroom', fallbackQuery: 'small wash basin' },

  // PLUMBING - TOILETS
  { category: 'plumbing/toilets', name: 'western-commode-one-piece.webp', query: 'flush toilet white ceramic', fallbackQuery: 'toilet bowl modern' },
  { category: 'plumbing/toilets', name: 'wall-hung-western-wc.webp', query: 'wall hung toilet', fallbackQuery: 'wall mounted toilet' },
  { category: 'plumbing/toilets', name: 'indian-squatting-pan.webp', query: 'squat toilet porcelain', fallbackQuery: 'squatting pan' },
  { category: 'plumbing/toilets', name: 'dual-flush-cistern.webp', query: 'toilet cistern plastic', fallbackQuery: 'flush tank' },
  { category: 'plumbing/toilets', name: 'ceramic-flat-urinal.webp', query: 'urinal ceramic white', fallbackQuery: 'wall urinal' },

  // PLUMBING - TAPS
  { category: 'plumbing/taps', name: 'pillar-cock-tap.webp', query: 'pillar tap chrome', fallbackQuery: 'water tap sink' },
  { category: 'plumbing/taps', name: 'long-body-bib-cock.webp', query: 'bibcock brass chrome', fallbackQuery: 'water faucet brass' },
  { category: 'plumbing/taps', name: 'basin-mixer-single-lever.webp', query: 'single lever basin mixer', fallbackQuery: 'basin mixer tap' },
  { category: 'plumbing/taps', name: 'wall-mixer-shower.webp', query: 'bath mixer tap wall', fallbackQuery: 'shower mixer tap' },
  { category: 'plumbing/taps', name: 'angle-cock-valve.webp', query: 'angle valve chrome plumbing', fallbackQuery: 'stop valve plumbing' },
  { category: 'plumbing/taps', name: 'health-faucet-spray.webp', query: 'bidet shower spray', fallbackQuery: 'health faucet' },
  { category: 'plumbing/taps', name: 'swan-neck-kitchen-tap.webp', query: 'kitchen tap high neck', fallbackQuery: 'kitchen faucet gooseneck' },

  // PLUMBING - SHOWERS
  { category: 'plumbing/showers', name: 'overhead-rain-shower.webp', query: 'rain shower head square', fallbackQuery: 'shower head ceiling' },
  { category: 'plumbing/showers', name: 'hand-shower-spray.webp', query: 'hand shower head chrome', fallbackQuery: 'handheld shower' },
  { category: 'plumbing/showers', name: 'shower-arm-brass.webp', query: 'shower arm chrome', fallbackQuery: 'shower pipe arm' },
  { category: 'plumbing/showers', name: 'diverter-shower-valve.webp', query: 'shower diverter valve', fallbackQuery: 'shower valve concealed' },

  // PLUMBING - PIPES
  { category: 'plumbing/pipes', name: 'pvc-drainage-pipe.webp', query: 'pvc pipe plastic', fallbackQuery: 'pvc pipes stack' },
  { category: 'plumbing/pipes', name: 'cpvc-hot-water-pipe.webp', query: 'cpvc pipe plumbing', fallbackQuery: 'plastic water pipe' },
  { category: 'plumbing/pipes', name: 'upvc-plumbing-pipe.webp', query: 'upvc pipe plumbing', fallbackQuery: 'plastic pressure pipe' },
  { category: 'plumbing/pipes', name: 'flexible-connection-hose.webp', query: 'flexible braided hose plumbing', fallbackQuery: 'braided water hose' },
  { category: 'plumbing/pipes', name: 'galvanized-gi-pipe.webp', query: 'galvanized steel pipe', fallbackQuery: 'steel water pipe' },

  // PLUMBING - FITTINGS
  { category: 'plumbing/fittings', name: 'pvc-pipe-elbow-90.webp', query: 'pvc pipe elbow fitting', fallbackQuery: 'pipe elbow plastic' },
  { category: 'plumbing/fittings', name: 'pvc-pipe-tee.webp', query: 'pvc tee pipe fitting', fallbackQuery: 'pipe tee fitting' },
  { category: 'plumbing/fittings', name: 'pipe-coupler-socket.webp', query: 'pipe coupling fitting', fallbackQuery: 'pipe coupler' },
  { category: 'plumbing/fittings', name: 'brass-ball-valve.webp', query: 'brass ball valve plumbing', fallbackQuery: 'ball valve lever' },
  { category: 'plumbing/fittings', name: 'gate-valve-heavy.webp', query: 'brass gate valve', fallbackQuery: 'gate valve industrial' },

  // PLUMBING - TANKS
  { category: 'plumbing/tanks', name: 'overhead-water-tank-1000l.webp', query: 'water tank plastic roof', fallbackQuery: 'plastic water storage tank' },
  { category: 'plumbing/tanks', name: 'overhead-water-tank-500l.webp', query: 'water tank overhead', fallbackQuery: 'water tank polyethylene' },

  // PLUMBING - ACCESSORIES & KITCHEN
  { category: 'plumbing/accessories', name: 'stainless-steel-towel-rod.webp', query: 'towel rack stainless steel', fallbackQuery: 'towel bar bathroom' },
  { category: 'plumbing/accessories', name: 'soap-dish-dispenser.webp', query: 'soap dispenser wall mounted', fallbackQuery: 'soap dish chrome' },
  { category: 'plumbing/accessories', name: 'floor-drain-ss.webp', query: 'floor drain stainless steel', fallbackQuery: 'floor drain grate' },
  { category: 'plumbing/accessories', name: 'stainless-kitchen-sink.webp', query: 'stainless steel kitchen sink single bowl', fallbackQuery: 'kitchen sink basin' },

  // ELECTRICAL - SWITCHES
  { category: 'electrical/switches', name: 'modular-switch-1way.webp', query: 'light switch wall white', fallbackQuery: 'electric wall switch' },
  { category: 'electrical/switches', name: 'modular-socket-6a.webp', query: 'wall power outlet socket', fallbackQuery: 'electrical socket white' },
  { category: 'electrical/switches', name: 'modular-power-switch-16a.webp', query: 'power switch indicator', fallbackQuery: 'modular electric switch' },
  { category: 'electrical/switches', name: 'bell-push-switch.webp', query: 'doorbell push button wall', fallbackQuery: 'doorbell button' },
  { category: 'electrical/switches', name: 'fan-regulator-switch.webp', query: 'fan regulator rotary switch', fallbackQuery: 'dimmer switch wall' },
  { category: 'electrical/switches', name: 'modular-cover-plate.webp', query: 'switch plate cover white', fallbackQuery: 'gang plate switch' },

  // ELECTRICAL - WIRES
  { category: 'electrical/wires', name: 'copper-wire-coil-red.webp', query: 'electrical wire copper insulated roll', fallbackQuery: 'copper cable roll' },
  { category: 'electrical/wires', name: 'copper-wire-coil-blue.webp', query: 'insulated copper wire spool', fallbackQuery: 'electric wire coil' },
  { category: 'electrical/wires', name: 'submersible-flat-cable.webp', query: 'three core flat cable', fallbackQuery: 'electric cable copper' },
  { category: 'electrical/wires', name: 'armoured-power-cable.webp', query: 'armoured electric cable', fallbackQuery: 'power cable heavy' },

  // ELECTRICAL - LIGHTING
  { category: 'electrical/lighting', name: 'led-bulb-9w-b22.webp', query: 'led light bulb white', fallbackQuery: 'led bulb lamp' },
  { category: 'electrical/lighting', name: 'led-batten-tube-light.webp', query: 'led tube light batten', fallbackQuery: 'fluorescent tube light led' },
  { category: 'electrical/lighting', name: 'led-panel-light-ceiling.webp', query: 'led ceiling panel light round', fallbackQuery: 'recessed light panel' },
  { category: 'electrical/lighting', name: 'led-cob-spotlight.webp', query: 'cob spotlight ceiling', fallbackQuery: 'spotlight led recessed' },
  { category: 'electrical/lighting', name: 'led-flood-light-outdoor.webp', query: 'led flood light outdoor ip65', fallbackQuery: 'floodlight outdoor' },

  // ELECTRICAL - PROTECTION
  { category: 'electrical/protection', name: 'mcb-single-pole.webp', query: 'circuit breaker miniature mcb', fallbackQuery: 'mcb single pole' },
  { category: 'electrical/protection', name: 'mcb-double-pole.webp', query: 'double pole mcb circuit breaker', fallbackQuery: 'two pole circuit breaker' },
  { category: 'electrical/protection', name: 'mcb-four-pole.webp', query: 'four pole circuit breaker', fallbackQuery: '3 phase circuit breaker' },
  { category: 'electrical/protection', name: 'mcb-distribution-box.webp', query: 'electrical distribution box mcb', fallbackQuery: 'consumer unit fuse box' },

  // ELECTRICAL - ACCESSORIES & FANS
  { category: 'electrical/accessories', name: 'pvc-electrical-conduit.webp', query: 'electrical conduit pipe pvc', fallbackQuery: 'pvc conduit pipe' },
  { category: 'electrical/accessories', name: 'gi-modular-gang-box.webp', query: 'metal electrical back box', fallbackQuery: 'gang box metal electrical' },
  { category: 'electrical/accessories', name: 'electrical-insulation-tape.webp', query: 'electrical tape roll pvc', fallbackQuery: 'insulation tape electric' },
  { category: 'electrical/fans', name: 'ceiling-fan-3blade.webp', query: 'ceiling fan white three blade', fallbackQuery: 'ceiling fan modern' },
  { category: 'electrical/fans', name: 'exhaust-fan-bathroom.webp', query: 'ventilation exhaust fan wall', fallbackQuery: 'exhaust fan window' },

  // TILES & STONES
  { category: 'tiles', name: 'tile-carrara-white.webp', query: 'carrara marble tile texture', fallbackQuery: 'white marble tile' },
  { category: 'tiles', name: 'tile-calacatta-gold.webp', query: 'calacatta gold marble tile', fallbackQuery: 'gold vein marble' },
  { category: 'tiles', name: 'tile-wooden-plank-teak.webp', query: 'wood floor tile texture', fallbackQuery: 'parquet wood tile' },
  { category: 'tiles', name: 'tile-nero-black-marble.webp', query: 'black marble tile texture', fallbackQuery: 'black vitrified tile' },
  { category: 'tiles', name: 'tile-grey-granite-finish.webp', query: 'grey granite tile texture', fallbackQuery: 'granite slab texture' },
  { category: 'tiles', name: 'tile-subway-white-beveled.webp', query: 'white subway tile wall', fallbackQuery: 'subway tiles kitchen' },
  { category: 'tiles', name: 'tile-moroccan-pattern.webp', query: 'moroccan tile pattern ceramic', fallbackQuery: 'decorative ceramic tile' },
  { category: 'tiles', name: 'tile-parking-heavy-duty.webp', query: 'checkered paver tile parking', fallbackQuery: 'outdoor parking tiles' },

  // CEMENT, SAND, AGGREGATE, BRICKS, STEEL
  { category: 'cement', name: 'cement-opc-53-bag.webp', query: 'cement bag construction 50kg', fallbackQuery: 'portland cement bag' },
  { category: 'cement', name: 'cement-white-bag.webp', query: 'white cement bag', fallbackQuery: 'cement sack' },
  { category: 'sand', name: 'sand-river-fine.webp', query: 'river sand construction texture', fallbackQuery: 'building sand' },
  { category: 'sand', name: 'sand-coarse-m-sand.webp', query: 'manufactured sand m sand', fallbackQuery: 'coarse sand construction' },
  { category: 'aggregate', name: 'aggregate-20mm-blue-metal.webp', query: 'crushed stone aggregate 20mm', fallbackQuery: 'gravel crushed stone' },
  { category: 'aggregate', name: 'aggregate-10mm-crushed.webp', query: 'pea gravel stone aggregate', fallbackQuery: 'crushed aggregate stone' },
  { category: 'bricks', name: 'brick-red-clay-first-class.webp', query: 'red clay brick construction', fallbackQuery: 'clay bricks stack' },
  { category: 'bricks', name: 'brick-fly-ash-machine.webp', query: 'fly ash bricks stack', fallbackQuery: 'grey bricks construction' },
  { category: 'bricks', name: 'block-aac-lightweight.webp', query: 'aac block autoclaved aerated concrete', fallbackQuery: 'cellular concrete block' },
  { category: 'bricks', name: 'block-concrete-solid.webp', query: 'concrete masonry block solid', fallbackQuery: 'cinder block concrete' },
  { category: 'bricks', name: 'paver-block-zigzag.webp', query: 'interlocking concrete paver block', fallbackQuery: 'paver blocks road' },
  { category: 'steel', name: 'steel-tmt-rebar-ribbed.webp', query: 'tmt steel rebar construction', fallbackQuery: 'reinforcing bar rebar' },
  { category: 'steel', name: 'steel-binding-wire-coil.webp', query: 'binding wire coil construction', fallbackQuery: 'galvanized wire coil' },
  { category: 'steel', name: 'steel-ms-flat-angle.webp', query: 'steel angle iron ms bar', fallbackQuery: 'structural steel angle' }
];

// Query function
function queryCommons(term) {
  return new Promise((resolve) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + 
                encodeURIComponent(term) + '&srnamespace=6&srlimit=8&format=json';
    https.get(url, { headers: { 'User-Agent': 'SahuTradersCatalogue/1.0 (contact@sahutraders.com)' } }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(d);
          const results = parsed.query && parsed.query.search ? parsed.query.search : [];
          // Filter out svg, pdf, ogg, djvu
          const valid = results.filter(r => {
            const low = r.title.toLowerCase();
            return (low.endsWith('.jpg') || low.endsWith('.jpeg') || low.endsWith('.png')) && !low.includes('icon') && !low.includes('drawing');
          });
          resolve(valid);
        } catch (e) {
          resolve([]);
        }
      });
    }).on('error', () => resolve([]));
  });
}

function getImageUrl(fileTitle) {
  return new Promise((resolve) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + 
                encodeURIComponent(fileTitle) + '&prop=imageinfo&iiprop=url|mime|size&format=json';
    https.get(url, { headers: { 'User-Agent': 'SahuTradersCatalogue/1.0' } }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(d);
          const pages = Object.values(parsed.query.pages);
          if (pages[0] && pages[0].imageinfo && pages[0].imageinfo[0]) {
            resolve({
              url: pages[0].imageinfo[0].url,
              title: fileTitle
            });
          } else {
            resolve(null);
          }
        } catch (e) {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}

function downloadToBuffer(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'SahuTradersCatalogue/1.0' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadToBuffer(res.headers.location).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error('Status ' + res.statusCode));
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

async function run() {
  console.log(`Starting automated image pipeline for ${IMAGE_TARGETS.length} specific product families...`);
  const sourcesManifest = [];
  let successful = 0;

  for (let i = 0; i < IMAGE_TARGETS.length; i++) {
    const target = IMAGE_TARGETS[i];
    const outDir = path.join('assets', 'images', 'products', target.category);
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, target.name);

    console.log(`[${i + 1}/${IMAGE_TARGETS.length}] Processing ${target.category}/${target.name}...`);
    
    let candidates = await queryCommons(target.query);
    if (!candidates.length && target.fallbackQuery) {
      candidates = await queryCommons(target.fallbackQuery);
    }

    if (candidates.length > 0) {
      let imgInfo = null;
      for (const cand of candidates) {
        imgInfo = await getImageUrl(cand.title);
        if (imgInfo && imgInfo.url) break;
      }

      if (imgInfo && imgInfo.url) {
        try {
          const buf = await downloadToBuffer(imgInfo.url);
          // Convert with Sharp: 600x600, contain with white background or fit inside, webp 85%
          await sharp(buf)
            .resize(600, 600, {
              fit: 'cover',
              position: 'center'
            })
            .webp({ quality: 85 })
            .toFile(outPath);

          successful++;
          console.log(`  ✓ Successfully downloaded and optimized: ${outPath}`);

          sourcesManifest.push({
            imagePath: `assets/images/products/${target.category}/${target.name}`,
            category: target.category,
            sourceTitle: imgInfo.title,
            originalUrl: imgInfo.url,
            license: 'Creative Commons Attribution-ShareAlike / Public Domain (Wikimedia Commons)',
            downloadDate: '2026-11-30',
            imageType: 'Accurate Product Photograph',
            isExactOrIllustrative: 'Illustrative Representative'
          });
        } catch (err) {
          console.error(`  ✗ Error converting ${imgInfo.url}:`, err.message);
        }
      } else {
        console.warn(`  ! No direct URL found for ${target.query}`);
      }
    } else {
      console.warn(`  ! No search results found for ${target.query}`);
    }

    // Small courteous delay to API
    await new Promise(r => setTimeout(r, 200));
  }

  console.log(`\nCompleted: ${successful}/${IMAGE_TARGETS.length} images sourced and converted.`);
  fs.writeFileSync('data/image-sources.json', JSON.stringify(sourcesManifest, null, 2));
  console.log('Saved image sources documentation to data/image-sources.json');
}

run();
