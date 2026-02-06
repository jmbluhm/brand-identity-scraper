/**
 * Improved color extraction with visual prominence weighting
 *
 * Key improvements:
 * - Visual weight calculation (not just frequency)
 * - Targeted extraction from meaningful elements
 * - Smart deduplication (15 RGB unit threshold)
 * - Automatic categorization (primary, secondary, text, bg)
 * - Position weighting (above-the-fold bonus)
 * - Size weighting (larger elements get more weight)
 */

import { parseRgb, rgbToHex, colorDistance, isGrayscale, getColorBrightness } from './colorAnalysis.js';

/**
 * Extract colors in browser context (runs in Puppeteer page.evaluate())
 * This function gets stringified and executed in the browser
 */
export function extractColorsInBrowser() {
  // Helper functions (must be defined inside since this runs in browser context)
  function rgbToHex(r, g, b) {
    const toHex = (n) => {
      const hex = Math.round(n).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  }

  function parseRgb(rgbString) {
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

  function isTransparent(rgbString) {
    return rgbString === 'rgba(0, 0, 0, 0)' ||
           rgbString === 'transparent' ||
           (rgbString.includes('rgba') && rgbString.includes(', 0)'));
  }

  function colorDistance(rgb1, rgb2) {
    return Math.sqrt(
      Math.pow(rgb1.r - rgb2.r, 2) +
      Math.pow(rgb1.g - rgb2.g, 2) +
      Math.pow(rgb1.b - rgb2.b, 2)
    );
  }

  function isVisible(el) {
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return rect.width > 0 &&
           rect.height > 0 &&
           style.display !== 'none' &&
           style.visibility !== 'hidden' &&
           style.opacity !== '0';
  }

  function isAboveFold(el) {
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight;
  }

  function getElementSize(el) {
    const rect = el.getBoundingClientRect();
    return rect.width * rect.height;
  }

  // Color extraction with visual weights
  const colorData = new Map();

  // Define element priorities and their base weights
  const elementTypes = [
    {
      selector: 'button, .btn, [role="button"], a.button, input[type="submit"], input[type="button"]',
      type: 'button',
      baseWeight: 5,
      properties: ['backgroundColor', 'color']
    },
    {
      selector: '.hero, [class*="hero"], [id*="hero"], header.hero, section:first-of-type',
      type: 'hero',
      baseWeight: 5,
      properties: ['backgroundColor', 'color']
    },
    {
      selector: 'header, nav, .header, .navbar, [class*="header"], [class*="nav"]',
      type: 'header',
      baseWeight: 4,
      properties: ['backgroundColor', 'color']
    },
    {
      selector: 'a.cta, .cta, [class*="cta"], [class*="call-to-action"]',
      type: 'cta',
      baseWeight: 5,
      properties: ['backgroundColor', 'color']
    },
    {
      selector: 'a:not(nav a):not(footer a)',
      type: 'link',
      baseWeight: 3,
      properties: ['color']
    },
    {
      selector: 'h1, h2, h3, h4, h5, h6',
      type: 'heading',
      baseWeight: 3,
      properties: ['color']
    },
    {
      selector: 'p, span, div',
      type: 'text',
      baseWeight: 2,
      properties: ['color']
    },
    {
      selector: 'body, main, section, article, .container, [class*="wrapper"]',
      type: 'background',
      baseWeight: 3,
      properties: ['backgroundColor']
    },
    {
      selector: '.card, [class*="card"], .panel, [class*="panel"]',
      type: 'card',
      baseWeight: 2,
      properties: ['backgroundColor', 'borderColor']
    }
  ];

  // Process each element type
  elementTypes.forEach(({ selector, type, baseWeight, properties }) => {
    try {
      const elements = document.querySelectorAll(selector);

      elements.forEach(el => {
        if (!isVisible(el)) return;

        const computed = window.getComputedStyle(el);
        const size = getElementSize(el);
        const aboveFold = isAboveFold(el);

        // Calculate size factor (larger elements get more weight, capped at 3x)
        const avgSize = 100 * 100; // Baseline 100x100px
        const sizeFactor = Math.min(3, Math.max(0.5, size / avgSize));

        // Position factor (above fold gets bonus)
        const positionFactor = aboveFold ? 1.5 : 1.0;

        // Final visual weight
        const visualWeight = baseWeight * sizeFactor * positionFactor;

        // Extract colors from specified properties
        properties.forEach(prop => {
          let colorValue;
          if (prop === 'backgroundColor') {
            colorValue = computed.backgroundColor;
          } else if (prop === 'color') {
            colorValue = computed.color;
          } else if (prop === 'borderColor') {
            colorValue = computed.borderColor;
          }

          if (!colorValue || isTransparent(colorValue)) return;

          const rgb = parseRgb(colorValue);
          if (!rgb) return;

          const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
          const key = hex;

          if (!colorData.has(key)) {
            colorData.set(key, {
              hex,
              rgb: colorValue,
              r: rgb.r,
              g: rgb.g,
              b: rgb.b,
              visualWeight: 0,
              frequency: 0,
              usageTypes: new Set(),
              usageDetails: []
            });
          }

          const data = colorData.get(key);
          data.visualWeight += visualWeight;
          data.frequency += 1;
          data.usageTypes.add(type);

          // Store usage detail (limit to avoid too much data)
          if (data.usageDetails.length < 5) {
            data.usageDetails.push({
              type,
              property: prop,
              aboveFold,
              size: Math.round(size)
            });
          }
        });
      });
    } catch (error) {
      console.warn(`Error processing ${selector}:`, error);
    }
  });

  // Convert to array and format
  const colors = Array.from(colorData.values()).map(color => ({
    hex: color.hex,
    rgb: color.rgb,
    r: color.r,
    g: color.g,
    b: color.b,
    visualWeight: color.visualWeight,
    frequency: color.frequency,
    usageTypes: Array.from(color.usageTypes),
    usageDetails: color.usageDetails,
    // Primary usage type (the one with highest weight)
    primaryUsage: Array.from(color.usageTypes)[0]
  }));

  // Sort by visual weight (not frequency)
  colors.sort((a, b) => b.visualWeight - a.visualWeight);

  return colors;
}

/**
 * Process extracted colors (runs in Node.js after browser extraction)
 * Deduplicates similar colors and categorizes them
 */
export function processExtractedColors(extractedColors) {
  if (!extractedColors || extractedColors.length === 0) {
    return {
      all: [],
      primary: null,
      secondary: [],
      text: [],
      background: [],
      byUsage: {}
    };
  }

  // Step 1: Deduplicate similar colors (within 15 RGB units)
  const deduplicated = deduplicateSimilarColors(extractedColors, 15);

  // Step 2: Limit to top colors by visual weight
  const topColors = deduplicated.slice(0, 20);

  // Step 3: Categorize colors
  const categorized = categorizeColors(topColors);

  return categorized;
}

/**
 * Deduplicate colors that are visually similar
 */
function deduplicateSimilarColors(colors, threshold = 15) {
  const unique = [];

  for (const color of colors) {
    const rgb = { r: color.r, g: color.g, b: color.b };

    // Check if similar color already exists
    const similarIndex = unique.findIndex(existing => {
      const existingRgb = { r: existing.r, g: existing.g, b: existing.b };
      return colorDistance(rgb, existingRgb) < threshold;
    });

    if (similarIndex === -1) {
      // New unique color
      unique.push(color);
    } else {
      // Merge with existing similar color
      const existing = unique[similarIndex];
      existing.visualWeight += color.visualWeight;
      existing.frequency += color.frequency;

      // Merge usage types
      const mergedTypes = new Set([...existing.usageTypes, ...color.usageTypes]);
      existing.usageTypes = Array.from(mergedTypes);

      // Merge usage details
      existing.usageDetails = [...existing.usageDetails, ...color.usageDetails].slice(0, 5);
    }
  }

  // Re-sort after merging
  unique.sort((a, b) => b.visualWeight - a.visualWeight);

  return unique;
}

/**
 * Categorize colors into primary, secondary, text, background, etc.
 */
function categorizeColors(colors) {
  const isColorGrayscale = (color) => {
    const { r, g, b } = color;
    return Math.abs(r - g) < 10 && Math.abs(g - b) < 10;
  };

  const getColorBrightness = (color) => {
    return (299 * color.r + 587 * color.g + 114 * color.b) / 1000;
  };

  // Separate chromatic (colorful) and grayscale colors
  const chromatic = colors.filter(c => !isColorGrayscale(c));
  const grayscale = colors.filter(c => isColorGrayscale(c));

  // Identify primary color (highest weight chromatic color from buttons/CTAs)
  const primaryCandidates = chromatic.filter(c =>
    c.usageTypes.includes('button') ||
    c.usageTypes.includes('cta') ||
    c.usageTypes.includes('hero')
  );
  const primary = primaryCandidates[0] || chromatic[0] || null;

  // Secondary colors (next 2-3 chromatic colors)
  const secondary = chromatic
    .filter(c => c.hex !== primary?.hex)
    .slice(0, 3);

  // Text colors (grayscale colors, darker ones)
  const text = grayscale
    .filter(c => {
      const brightness = getColorBrightness(c);
      return brightness < 180 && c.usageTypes.includes('text') || c.usageTypes.includes('heading');
    })
    .slice(0, 3);

  // Background colors (lighter grayscale, or specific background usage)
  const background = colors
    .filter(c => {
      const brightness = getColorBrightness(c);
      return (brightness > 200 && isColorGrayscale(c)) || c.usageTypes.includes('background');
    })
    .slice(0, 3);

  // Group by usage type
  const byUsage = {};
  colors.forEach(color => {
    color.usageTypes.forEach(type => {
      if (!byUsage[type]) {
        byUsage[type] = [];
      }
      byUsage[type].push(color);
    });
  });

  // Add formatted usage string for display
  const formattedColors = colors.map(color => {
    const usageStr = color.usageTypes.join(', ');
    const details = color.usageDetails[0]; // Primary usage detail
    const detailStr = details ? `${details.type}${details.aboveFold ? ' (above-fold)' : ''}` : usageStr;

    return {
      ...color,
      usage: detailStr,
      usageString: usageStr
    };
  });

  return {
    all: formattedColors,
    primary: primary ? { ...primary, usage: primary.usageTypes.join(', ') } : null,
    secondary: secondary.map(c => ({ ...c, usage: c.usageTypes.join(', ') })),
    text: text.map(c => ({ ...c, usage: c.usageTypes.join(', ') })),
    background: background.map(c => ({ ...c, usage: c.usageTypes.join(', ') })),
    byUsage
  };
}

/**
 * Extract colors from screenshot using color quantization
 * This is a supplementary approach for sites with complex designs
 */
export async function extractColorsFromScreenshot(page) {
  // Take screenshot and analyze dominant colors
  const screenshot = await page.screenshot({
    encoding: 'binary',
    clip: {
      x: 0,
      y: 0,
      width: 1920,
      height: 1080
    }
  });

  // This would require an image processing library like sharp or jimp
  // For now, return empty array - can be implemented if needed
  console.warn('Screenshot-based color extraction not yet implemented');
  return [];
}

/**
 * Helper to merge colors from multiple sources (DOM + screenshot)
 */
export function mergeColorSources(domColors, screenshotColors) {
  // Combine and deduplicate colors from both sources
  const combined = [...domColors, ...screenshotColors];
  return deduplicateSimilarColors(combined, 15);
}
