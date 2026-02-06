/**
 * Test script to validate improved color extraction
 *
 * Usage:
 *   node test-color-extraction.js                    # Test all known brands
 *   node test-color-extraction.js https://stripe.com # Test specific site
 */

import { scrapeWebsite } from './services/scraper.js';

// Known brands with their expected primary colors for validation
const TEST_BRANDS = [
  {
    url: 'https://stripe.com',
    name: 'Stripe',
    expectedPrimary: '#635BFF', // Stripe purple
    tolerance: 20 // RGB distance tolerance
  },
  {
    url: 'https://github.com',
    name: 'GitHub',
    expectedPrimary: '#24292E', // GitHub dark
    tolerance: 20
  },
  {
    url: 'https://vercel.com',
    name: 'Vercel',
    expectedPrimary: '#000000', // Vercel black
    tolerance: 20
  },
  {
    url: 'https://tailwindcss.com',
    name: 'Tailwind CSS',
    expectedPrimary: '#06B6D4', // Tailwind cyan
    tolerance: 20
  },
  {
    url: 'https://shopify.com',
    name: 'Shopify',
    expectedPrimary: '#96BF48', // Shopify green
    tolerance: 20
  }
];

function parseHex(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function colorDistance(rgb1, rgb2) {
  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
}

async function testSite(url, expectedPrimary = null, tolerance = 20, name = null) {
  console.log('\n' + '='.repeat(80));
  console.log(`Testing: ${name || url}`);
  console.log('='.repeat(80));

  try {
    const startTime = Date.now();
    const result = await scrapeWebsite(url);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    const colors = result.aggregatedData?.colors || result.homepage?.colors;

    if (!colors || !colors.all || colors.all.length === 0) {
      console.log('❌ No colors extracted!');
      return { success: false, url, error: 'No colors extracted' };
    }

    console.log(`\n✅ Extraction completed in ${duration}s`);
    console.log(`📊 Total colors extracted: ${colors.all.length}`);

    // Display primary color
    if (colors.primary) {
      console.log(`\n🎯 Primary Color Identified:`);
      console.log(`   ${colors.primary.hex}`);
      console.log(`   Usage: ${colors.primary.usage}`);
      console.log(`   Visual Weight: ${colors.primary.visualWeight.toFixed(1)}`);
      console.log(`   Frequency: ${colors.primary.frequency}`);
    } else {
      console.log('\n⚠️  No primary color identified');
    }

    // Display top 5 colors
    console.log(`\n🎨 Top 5 Colors by Visual Weight:`);
    colors.all.slice(0, 5).forEach((color, i) => {
      const bar = '█'.repeat(Math.min(50, Math.round(color.visualWeight / 5)));
      console.log(`   ${i + 1}. ${color.hex.padEnd(8)} ${bar}`);
      console.log(`      ${color.usage}`);
      console.log(`      Weight: ${color.visualWeight.toFixed(1)} | Frequency: ${color.frequency}`);
    });

    // Display secondary colors
    if (colors.secondary && colors.secondary.length > 0) {
      console.log(`\n🎨 Secondary Colors:`);
      colors.secondary.forEach((color, i) => {
        console.log(`   ${i + 1}. ${color.hex} (${color.usage})`);
      });
    }

    // Display text colors
    if (colors.text && colors.text.length > 0) {
      console.log(`\n📝 Text Colors:`);
      colors.text.forEach((color, i) => {
        console.log(`   ${i + 1}. ${color.hex} (${color.usage})`);
      });
    }

    // Display background colors
    if (colors.background && colors.background.length > 0) {
      console.log(`\n🎭 Background Colors:`);
      colors.background.forEach((color, i) => {
        console.log(`   ${i + 1}. ${color.hex} (${color.usage})`);
      });
    }

    // Validate against expected primary (if provided)
    if (expectedPrimary && colors.primary) {
      const expected = parseHex(expectedPrimary);
      const actual = { r: colors.primary.r, g: colors.primary.g, b: colors.primary.b };
      const distance = colorDistance(expected, actual);

      console.log(`\n✓ Validation:`);
      console.log(`   Expected: ${expectedPrimary}`);
      console.log(`   Actual:   ${colors.primary.hex}`);
      console.log(`   Distance: ${distance.toFixed(1)} (tolerance: ${tolerance})`);

      if (distance <= tolerance) {
        console.log(`   ✅ PASS - Primary color correctly identified!`);
        return { success: true, url, distance, colors: colors.all.length };
      } else {
        console.log(`   ⚠️  CLOSE - Primary color is close but not exact`);
        return { success: false, url, distance, colors: colors.all.length };
      }
    }

    // Quality checks
    console.log(`\n📈 Quality Metrics:`);
    const chromatic = colors.all.filter(c => {
      const isGray = Math.abs(c.r - c.g) < 10 && Math.abs(c.g - c.b) < 10;
      return !isGray;
    });
    console.log(`   Chromatic colors: ${chromatic.length}`);
    console.log(`   Grayscale colors: ${colors.all.length - chromatic.length}`);

    const hasGoodDistribution = colors.all[0]?.visualWeight > colors.all[4]?.visualWeight * 1.5;
    console.log(`   Weight distribution: ${hasGoodDistribution ? '✅ Good' : '⚠️  Flat'}`);

    return { success: true, url, colors: colors.all.length };

  } catch (error) {
    console.log(`\n❌ Error: ${error.message}`);
    return { success: false, url, error: error.message };
  }
}

async function runTests() {
  console.log('\n🧪 Color Extraction Test Suite');
  console.log('Testing improved visual prominence weighting...\n');

  // Check if specific URL provided
  const args = process.argv.slice(2);
  if (args.length > 0) {
    const url = args[0];
    await testSite(url);
    process.exit(0);
  }

  // Test all known brands
  const results = [];
  for (const brand of TEST_BRANDS) {
    const result = await testSite(brand.url, brand.expectedPrimary, brand.tolerance, brand.name);
    results.push(result);

    // Wait a bit between tests to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // Summary
  console.log('\n' + '='.repeat(80));
  console.log('📊 Test Summary');
  console.log('='.repeat(80));

  const passed = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;

  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    const detail = result.error || `${result.colors} colors, distance: ${result.distance?.toFixed(1) || 'N/A'}`;
    console.log(`${status} ${result.url}`);
    console.log(`   ${detail}`);
  });

  console.log(`\n${passed}/${results.length} tests passed`);

  if (passed === results.length) {
    console.log('\n🎉 All tests passed! Color extraction is working great.');
  } else if (passed > 0) {
    console.log('\n⚠️  Some tests passed. Color extraction is working but may need tuning.');
  } else {
    console.log('\n❌ Tests failed. Check the implementation.');
  }

  process.exit(failed > 0 ? 1 : 0);
}

// Run tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
