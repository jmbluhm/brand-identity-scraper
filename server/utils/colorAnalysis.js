/**
 * Color analysis utilities for extracting and processing colors
 */

export function rgbToHex(r, g, b) {
  const toHex = (n) => {
    const hex = Math.round(n).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function parseRgb(rgbString) {
  const match = rgbString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/);
  if (match) {
    return {
      r: parseInt(match[1]),
      g: parseInt(match[2]),
      b: parseInt(match[3])
    };
  }
  return null;
}

export function isTransparent(rgbString) {
  return rgbString === 'rgba(0, 0, 0, 0)' ||
         rgbString === 'transparent' ||
         rgbString.includes('rgba') && rgbString.includes(', 0)');
}

export function colorDistance(rgb1, rgb2) {
  // Euclidean distance in RGB color space
  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
}

export function deduplicateColors(colors, threshold = 10) {
  const unique = [];

  for (const color of colors) {
    const rgb = parseRgb(color.rgb || `rgb(${color.r}, ${color.g}, ${color.b})`);
    if (!rgb) continue;

    // Check if similar color already exists
    const isDuplicate = unique.some(existingColor => {
      const existingRgb = parseRgb(existingColor.rgb);
      return existingRgb && colorDistance(rgb, existingRgb) < threshold;
    });

    if (!isDuplicate) {
      unique.push({
        ...color,
        hex: rgbToHex(rgb.r, rgb.g, rgb.b)
      });
    }
  }

  return unique;
}

export function getColorBrightness(rgb) {
  // Calculate perceived brightness (0-255)
  // Using formula: (299*R + 587*G + 114*B) / 1000
  return (299 * rgb.r + 587 * rgb.g + 114 * rgb.b) / 1000;
}

export function isGrayscale(rgb, threshold = 10) {
  return Math.abs(rgb.r - rgb.g) < threshold &&
         Math.abs(rgb.g - rgb.b) < threshold;
}

/**
 * Get the most prominent color from a color array
 * (highest visual weight or frequency)
 */
export function getPrimaryColor(colors) {
  if (!colors || colors.length === 0) return null;

  // If colors have visualWeight, use that
  if (colors[0]?.visualWeight !== undefined) {
    const chromatic = colors.filter(c => !isGrayscale({ r: c.r, g: c.g, b: c.b }));
    return chromatic[0] || colors[0];
  }

  // Fallback to frequency
  return colors.sort((a, b) => (b.frequency || 0) - (a.frequency || 0))[0];
}

/**
 * Format color data for AI prompt consumption
 */
export function formatColorsForAI(colorData) {
  if (!colorData) return 'No colors extracted';

  const lines = [];

  // Primary color
  if (colorData.primary) {
    lines.push(`Primary: ${colorData.primary.hex} (${colorData.primary.usage})`);
  }

  // Secondary colors
  if (colorData.secondary && colorData.secondary.length > 0) {
    const secondary = colorData.secondary.map(c => `${c.hex} (${c.usage})`).join(', ');
    lines.push(`Secondary: ${secondary}`);
  }

  // Text colors
  if (colorData.text && colorData.text.length > 0) {
    const text = colorData.text.map(c => c.hex).join(', ');
    lines.push(`Text: ${text}`);
  }

  // Background colors
  if (colorData.background && colorData.background.length > 0) {
    const bg = colorData.background.map(c => c.hex).join(', ');
    lines.push(`Background: ${bg}`);
  }

  // All colors summary
  if (colorData.all && colorData.all.length > 0) {
    lines.push(`\nTop 10 by visual weight:`);
    colorData.all.slice(0, 10).forEach((c, i) => {
      lines.push(`${i + 1}. ${c.hex} - ${c.usage} (weight: ${c.visualWeight?.toFixed(1) || 'N/A'})`);
    });
  }

  return lines.join('\n');
}

/**
 * Check if a color is likely a brand color (chromatic and prominent)
 */
export function isBrandColor(color) {
  if (!color) return false;

  const rgb = { r: color.r, g: color.g, b: color.b };

  // Must be chromatic (not grayscale)
  if (isGrayscale(rgb, 15)) return false;

  // Must have reasonable saturation
  const max = Math.max(rgb.r, rgb.g, rgb.b);
  const min = Math.min(rgb.r, rgb.g, rgb.b);
  const saturation = max === 0 ? 0 : (max - min) / max;

  if (saturation < 0.2) return false;

  // Must be used in important contexts
  if (color.usageTypes) {
    const importantTypes = ['button', 'cta', 'hero', 'header', 'link'];
    return color.usageTypes.some(type => importantTypes.includes(type));
  }

  return true;
}
