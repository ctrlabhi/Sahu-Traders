(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SahuCalcCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const LENGTH_TO_M = { mm: 0.001, cm: 0.01, m: 1, inch: 0.0254, ft: 0.3048, yard: 0.9144 };
  const AREA_TO_SQM = { sqft: 0.09290304, sqm: 1, sqyd: 0.83612736 };
  const VOL_TO_CBM = { cft: 0.028316846592, cbm: 1, liter: 0.001 };
  const WEIGHT_TO_KG = { g: 0.001, kg: 1, quintal: 100, ton: 1000 };

  const UNIT_GROUPS = {
    length: { label: 'Length', factors: LENGTH_TO_M, names: { mm: 'Millimeter (mm)', cm: 'Centimeter (cm)', m: 'Meter (m)', inch: 'Inch (in)', ft: 'Feet (ft)', yard: 'Yard (yd)' } },
    area: { label: 'Area', factors: AREA_TO_SQM, names: { sqft: 'Square Feet (Sq. Ft.)', sqm: 'Square Meter (m²)', sqyd: 'Square Yard (Sq. Yd.)' } },
    volume: { label: 'Volume', factors: VOL_TO_CBM, names: { cft: 'Cubic Feet (CFT)', cbm: 'Cubic Meter (m³)', liter: 'Liter (L)' } },
    weight: { label: 'Weight', factors: WEIGHT_TO_KG, names: { g: 'Gram (g)', kg: 'Kilogram (Kg)', quintal: 'Quintal (100 Kg)', ton: 'Metric Ton (1000 Kg)' } }
  };

  function safeNum(val, fallback = 0) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function round2(n) {
    return Math.round((safeNum(n) + Number.EPSILON) * 100) / 100;
  }

  function formatINR(amount) {
    if (amount === null || amount === undefined || !Number.isFinite(Number(amount))) return 'Contact for Price';
    return '₹' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatNumber(n, decimals = 2) {
    if (!Number.isFinite(Number(n))) return '0';
    return Number(n).toLocaleString('en-IN', { maximumFractionDigits: decimals });
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function toMeters(val, unit) {
    return safeNum(val) * (LENGTH_TO_M[unit] || 1);
  }

  function convertUnit(category, value, fromUnit, toUnit) {
    const group = UNIT_GROUPS[category];
    if (!group || !group.factors[fromUnit] || !group.factors[toUnit]) return null;
    const v = safeNum(value, NaN);
    if (!Number.isFinite(v) || v < 0) return null;
    const base = v * group.factors[fromUnit];
    return base / group.factors[toUnit];
  }

  function calcTiles({ length, width, areaUnit = 'ft', tileLength, tileWidth, tileUnit = 'mm', wastagePct = 10, tilesPerBox = 0, price = null, priceUnit = 'Sq. Ft.' }) {
    const lM = toMeters(length, areaUnit);
    const wM = toMeters(width, areaUnit);
    const tLM = toMeters(tileLength, tileUnit);
    const tWM = toMeters(tileWidth, tileUnit);
    const wPct = Math.max(0, safeNum(wastagePct, 0));
    if (lM <= 0 || wM <= 0 || tLM <= 0 || tWM <= 0) return { error: 'Enter positive room and tile dimensions.' };

    const measuredSqm = lM * wM;
    const measuredSqft = measuredSqm / AREA_TO_SQM.sqft;
    const extraSqft = measuredSqft * (wPct / 100);
    const requiredSqft = measuredSqft + extraSqft;
    const requiredSqm = measuredSqm * (1 + wPct / 100);

    const tileAreaSqm = tLM * tWM;
    const tileAreaSqft = tileAreaSqm / AREA_TO_SQM.sqft;

    const tilesCount = Math.ceil(requiredSqft / tileAreaSqft);
    const boxCap = Math.floor(safeNum(tilesPerBox, 0));
    const boxesCount = boxCap > 0 ? Math.ceil(tilesCount / boxCap) : null;
    const purchasedTiles = boxesCount !== null ? boxesCount * boxCap : tilesCount;
    const purchasedSqft = purchasedTiles * tileAreaSqft;

    let cost = null;
    const rate = price !== null && price !== '' && safeNum(price, 0) > 0 ? safeNum(price) : null;
    if (rate !== null) {
      const u = String(priceUnit || 'Sq. Ft.').toLowerCase();
      if (u.includes('box') && boxesCount !== null) cost = round2(boxesCount * rate);
      else if (u.includes('piece') || u.includes('tile')) cost = round2(purchasedTiles * rate);
      else cost = round2(purchasedSqft * rate);
    }

    return {
      measuredSqft: round2(measuredSqft),
      measuredSqm: round2(measuredSqm),
      extraSqft: round2(extraSqft),
      requiredSqft: round2(requiredSqft),
      requiredSqm: round2(requiredSqm),
      tileAreaSqft: round2(tileAreaSqft),
      tilesCount,
      boxesCount,
      purchasedTiles,
      purchasedSqft: round2(purchasedSqft),
      cost
    };
  }

  function calcBricks({ wallLen, wallHeight, wallThick, lenUnit = 'ft', thickUnit = 'inch', brickLen = 9, brickWidth = 4.5, brickHeight = 3, brickUnit = 'inch', mortarMm = 10, openingAreaSqft = 0, wastagePct = 5, pricePerBrick = null }) {
    const wLM = toMeters(wallLen, lenUnit);
    const wHM = toMeters(wallHeight, lenUnit);
    const wTM = toMeters(wallThick, thickUnit);
    const bLM = toMeters(brickLen, brickUnit);
    const bWM = toMeters(brickWidth, brickUnit);
    const bHM = toMeters(brickHeight, brickUnit);
    const mortarM = Math.max(0, safeNum(mortarMm, 10)) * 0.001;
    const openSqm = Math.max(0, safeNum(openingAreaSqft, 0)) * AREA_TO_SQM.sqft;
    const wPct = Math.max(0, safeNum(wastagePct, 0));

    if (wLM <= 0 || wHM <= 0 || wTM <= 0 || bLM <= 0 || bWM <= 0 || bHM <= 0) {
      return { error: 'Enter positive wall and brick dimensions.' };
    }
    const grossAreaSqm = wLM * wHM;
    if (openSqm >= grossAreaSqm) {
      return { error: 'Opening area must be smaller than gross wall area.' };
    }
    const netAreaSqm = grossAreaSqm - openSqm;
    const netVolCbm = netAreaSqm * wTM;
    const nominalBrickVolCbm = (bLM + mortarM) * (bWM + mortarM) * (bHM + mortarM);
    const bricksBeforeWastage = Math.ceil(netVolCbm / nominalBrickVolCbm);
    const bricksWithWastage = Math.ceil(bricksBeforeWastage * (1 + wPct / 100));
    const rate = pricePerBrick !== null && pricePerBrick !== '' && safeNum(pricePerBrick, 0) > 0 ? safeNum(pricePerBrick) : null;

    return {
      grossAreaSqft: round2(grossAreaSqm / AREA_TO_SQM.sqft),
      openingAreaSqft: round2(openSqm / AREA_TO_SQM.sqft),
      netAreaSqft: round2(netAreaSqm / AREA_TO_SQM.sqft),
      wallVolumeCft: round2(netVolCbm / VOL_TO_CBM.cft),
      wallVolumeCbm: round2(netVolCbm),
      bricksBeforeWastage,
      bricksWithWastage,
      cost: rate !== null ? round2(bricksWithWastage * rate) : null
    };
  }

  function calcCement({ mode = 'bags', bags = 10, requiredKg = 500, bagWeightKg = 50, extraPct = 0, pricePerBag = null }) {
    const bw = safeNum(bagWeightKg, 0);
    const ext = Math.max(0, safeNum(extraPct, 0));
    if (bw <= 0) return { error: 'Bag weight must be greater than zero.' };

    let baseBags = 0;
    let reqKg = 0;
    if (mode === 'weight') {
      reqKg = safeNum(requiredKg, 0);
      if (reqKg <= 0) return { error: 'Enter a positive cement requirement in Kg.' };
      baseBags = Math.ceil(reqKg / bw);
    } else {
      const b = safeNum(bags, 0);
      if (b <= 0) return { error: 'Enter a positive number of bags.' };
      baseBags = Math.ceil(b);
      reqKg = baseBags * bw;
    }

    const totalBags = Math.ceil(baseBags * (1 + ext / 100));
    const totalPurchasableKg = round2(totalBags * bw);
    const rate = pricePerBag !== null && pricePerBag !== '' && safeNum(pricePerBag, 0) > 0 ? safeNum(pricePerBag) : null;

    return {
      baseBags,
      totalBags,
      requiredKg: round2(reqKg),
      totalPurchasableKg,
      cost: rate !== null ? round2(totalBags * rate) : null
    };
  }

  function calcSandOrAggregate({ mode = 'dimensions', requiredQty = 100, qtyUnit = 'cft', length = 10, width = 5, depth = 2, dimUnit = 'ft', price = null, priceUnit = 'CFT', bulkDensityKgPerCbm = null, vehicleCapacityCft = null }) {
    let cbm = 0;
    if (mode === 'known') {
      const q = safeNum(requiredQty, 0);
      if (q <= 0) return { error: 'Enter a positive quantity.' };
      cbm = q * (VOL_TO_CBM[qtyUnit] || VOL_TO_CBM.cft);
    } else {
      const l = toMeters(length, dimUnit);
      const w = toMeters(width, dimUnit);
      const d = toMeters(depth, dimUnit);
      if (l <= 0 || w <= 0 || d <= 0) return { error: 'Enter positive length, width and depth.' };
      cbm = l * w * d;
    }

    const cft = cbm / VOL_TO_CBM.cft;
    const rate = price !== null && price !== '' && safeNum(price, 0) > 0 ? safeNum(price) : null;
    let cost = null;
    if (rate !== null) {
      const pu = String(priceUnit || 'CFT').toLowerCase();
      if (pu.includes('cubic meter') || pu.includes('cbm')) cost = round2(cbm * rate);
      else cost = round2(cft * rate);
    }

    const density = bulkDensityKgPerCbm !== null && bulkDensityKgPerCbm !== '' && safeNum(bulkDensityKgPerCbm, 0) > 0 ? safeNum(bulkDensityKgPerCbm) : null;
    const weightKg = density !== null ? round2(cbm * density) : null;
    const vehCap = vehicleCapacityCft !== null && vehicleCapacityCft !== '' && safeNum(vehicleCapacityCft, 0) > 0 ? safeNum(vehicleCapacityCft) : null;
    const loads = vehCap !== null ? Math.ceil(cft / vehCap) : null;

    return {
      cft: round2(cft),
      cbm: round2(cbm),
      weightKg,
      weightTon: weightKg !== null ? round2(weightKg / 1000) : null,
      loads,
      cost
    };
  }

  function calcSteel({ diameterMm = 12, lengthM = 12, barsCount = 10, pricePerKg = null }) {
    const d = safeNum(diameterMm, 0);
    const l = safeNum(lengthM, 0);
    const n = safeNum(barsCount, 0);
    if (d <= 0 || l <= 0 || n <= 0) return { error: 'Enter positive diameter, length and bar count.' };

    const weightPerMeter = (d * d) / 162;
    const weightPerBar = weightPerMeter * l;
    const totalWeightKg = weightPerBar * n;
    const rate = pricePerKg !== null && pricePerKg !== '' && safeNum(pricePerKg, 0) > 0 ? safeNum(pricePerKg) : null;

    return {
      weightPerMeter: round2(weightPerMeter),
      weightPerBar: round2(weightPerBar),
      barsCount: Math.ceil(n),
      totalWeightKg: round2(totalWeightKg),
      cost: rate !== null ? round2(totalWeightKg * rate) : null
    };
  }

  function calcArea({ shape = 'rectangle', a = 15, b = 12, unit = 'ft' }) {
    const aM = toMeters(a, unit);
    const bM = toMeters(b, unit);
    if (aM <= 0 || ((shape === 'rectangle' || shape === 'triangle') && bM <= 0)) {
      return { error: 'Enter positive dimensions.' };
    }
    let sqm = 0;
    if (shape === 'square') sqm = aM * aM;
    else if (shape === 'rectangle') sqm = aM * bM;
    else if (shape === 'triangle') sqm = 0.5 * aM * bM;
    else if (shape === 'circle') sqm = Math.PI * aM * aM;

    return {
      sqft: round2(sqm / AREA_TO_SQM.sqft),
      sqm: round2(sqm),
      sqyd: round2(sqm / AREA_TO_SQM.sqyd)
    };
  }

  function calcBudget(rows) {
    let estimatedTotal = 0;
    let incompleteCount = 0;
    const normalized = (rows || []).map(r => {
      const qty = safeNum(r.quantity, 0);
      const rate = r.rate !== null && r.rate !== '' && safeNum(r.rate, 0) > 0 ? safeNum(r.rate) : null;
      const subtotal = (qty > 0 && rate !== null) ? round2(qty * rate) : null;
      if (subtotal !== null) estimatedTotal += subtotal;
      else incompleteCount++;
      return { ...r, quantity: qty, rate, subtotal };
    });
    return {
      rows: normalized,
      itemCount: normalized.length,
      estimatedTotal: round2(estimatedTotal),
      incompleteCount
    };
  }

  function buildWhatsAppUrl(lines) {
    const text = (Array.isArray(lines) ? lines : [lines]).filter(Boolean).join('\n');
    return `https://wa.me/919430047804?text=${encodeURIComponent(text)}`;
  }

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  return {
    UNIT_GROUPS,
    safeNum,
    round2,
    formatINR,
    formatNumber,
    escapeHtml,
    convertUnit,
    calcTiles,
    calcBricks,
    calcCement,
    calcSandOrAggregate,
    calcSteel,
    calcArea,
    calcBudget,
    buildWhatsAppUrl,
    readStorage,
    writeStorage
  };
});
