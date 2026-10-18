// scripts/contrast.mjs
// Standalone Node script to calculate WCAG 2.1 contrast ratios (no packages)

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]) {
  const srgb = [r, g, b].map((val) => {
    const channel = val / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

function getContrastRatio(hexForeground, hexBackground) {
  const lumFg = relativeLuminance(hexToRgb(hexForeground));
  const lumBg = relativeLuminance(hexToRgb(hexBackground));
  const lighter = Math.max(lumFg, lumBg);
  const darker = Math.min(lumFg, lumBg);
  return (lighter + 0.05) / (darker + 0.05);
}

function formatResult(ratio) {
  const rStr = ratio.toFixed(2) + ':1';
  let status = '';
  if (ratio >= 7.0) {
    status = 'PASS AAA (Normal & Large)';
  } else if (ratio >= 4.5) {
    status = 'PASS AA (Normal & Large)';
  } else if (ratio >= 3.0) {
    status = 'PASS AA Large only (FAIL Normal)';
  } else {
    status = 'FAIL AA (< 3.0:1)';
  }
  return { ratio: rStr, status, passesAA: ratio >= 4.5 };
}

export function runAudit(colors, surfaces, title) {
  console.log(`\n=== ${title} ===\n`);
  const rows = [];

  for (const [sName, sHex] of Object.entries(surfaces)) {
    for (const [cName, cHex] of Object.entries(colors)) {
      const ratio = getContrastRatio(cHex, sHex);
      const res = formatResult(ratio);
      rows.push({
        Surface: `${sName} (${sHex})`,
        Token: cName,
        Hex: cHex,
        Contrast: res.ratio,
        'WCAG AA Normal': res.passesAA ? 'PASS' : 'FAIL',
        Rating: res.status,
      });
    }
  }

  console.table(rows);
  return rows;
}

const surfaces = {
  background: '#F5EFE4',
  card: '#FFFDF8',
};

const initialColors = {
  primary: '#2F4A3C',
  secondary: '#7E9C88',
  text: '#1F2A24',
  alert: '#B5654A',
};

const updatedColors = {
  primary: '#2F4A3C',
  secondary: '#7E9C88',
  text: '#1F2A24',
  alert: '#B5654A',
  'text-muted': '#4F6354',
  'alert-text': '#943B22',
};

const alertSurfaces = {
  'alert-success': '#EBF2ED',
  'alert-warning': '#FAF3EA',
  'alert-crisis': '#F9ECE7',
};

const aaSafeTokens = {
  'text-muted': '#4F6354',
  'alert-text': '#943B22',
  primary: '#2F4A3C',
  text: '#1F2A24',
};

// Check if arg --updated or --initial or --alerts or run all
const mode = process.argv[2];
if (mode === '--initial') {
  runAudit(initialColors, surfaces, 'INITIAL PALETTE CONTRAST AUDIT');
} else if (mode === '--updated') {
  runAudit(updatedColors, surfaces, 'UPDATED PALETTE CONTRAST AUDIT (WITH AA-SAFE TOKENS)');
} else if (mode === '--alerts') {
  runAudit(aaSafeTokens, alertSurfaces, 'ALERT BACKGROUNDS CONTRAST AUDIT (AA-SAFE TEXT TOKENS)');
} else {
  runAudit(initialColors, surfaces, 'TABLE 1: INITIAL PALETTE CONTRAST AUDIT');
  runAudit(updatedColors, surfaces, 'TABLE 2: UPDATED PALETTE (WITH --color-text-muted & --color-alert-text)');
  runAudit(aaSafeTokens, alertSurfaces, 'TABLE 3: ALERT BACKGROUNDS CONTRAST AUDIT (AA-SAFE TEXT TOKENS)');
}
