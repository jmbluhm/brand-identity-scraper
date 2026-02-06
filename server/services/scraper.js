/**
 * Puppeteer-based multi-page web scraping service
 */

import puppeteer from 'puppeteer';
import dotenv from 'dotenv';
import { isInternalLink, shouldSkipUrl } from '../utils/urlHelpers.js';
import { ScrapingError } from '../utils/errorHandler.js';
import { processExtractedColors } from '../utils/colorExtraction-improved.js';

dotenv.config();

const SCRAPE_CONFIG = {
  timeout: parseInt(process.env.SCRAPE_TIMEOUT) || 60000,
  maxPages: parseInt(process.env.MAX_PAGES_TO_SCRAPE) || 5,
  headless: process.env.PUPPETEER_HEADLESS !== 'false',
  viewport: {
    width: parseInt(process.env.BROWSER_WIDTH) || 1920,
    height: parseInt(process.env.BROWSER_HEIGHT) || 1080
  }
};

export async function scrapeWebsite(url) {
  console.log(`Starting scrape for: ${url}`);

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: SCRAPE_CONFIG.headless,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      defaultViewport: SCRAPE_CONFIG.viewport
    });

    const page = await browser.newPage();

    // Set realistic user agent
    await page.setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Block heavy resources to speed up scraping
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const resourceType = req.resourceType();
      if (['image', 'media', 'font', 'stylesheet'].includes(resourceType)) {
        req.abort();
      } else {
        req.continue();
      }
    });

    // 1. Scrape homepage
    console.log(`Scraping homepage: ${url}`);
    const homepage = await scrapePage(page, url);

    // 2. Discover internal links
    const internalLinks = await discoverLinks(page, url);
    const prioritizedLinks = prioritizeLinks(internalLinks);
    const linksToScrape = prioritizedLinks.slice(0, SCRAPE_CONFIG.maxPages - 1);

    console.log(`Found ${internalLinks.length} internal links, scraping top ${linksToScrape.length}`);

    // 3. Scrape additional pages
    const additionalPages = [];
    for (const link of linksToScrape) {
      try {
        console.log(`Scraping: ${link}`);
        const pageData = await scrapePage(page, link);
        additionalPages.push(pageData);
      } catch (error) {
        console.warn(`Failed to scrape ${link}:`, error.message);
        // Continue with other pages
      }
    }

    // 4. Aggregate data across all pages
    const aggregatedData = aggregateData([homepage, ...additionalPages]);

    await browser.close();

    return {
      homepage,
      additionalPages,
      aggregatedData
    };

  } catch (error) {
    if (browser) {
      await browser.close();
    }
    throw new ScrapingError(`Scraping failed: ${error.message}`, url);
  }
}

async function scrapePage(page, url) {
  try {
    await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: SCRAPE_CONFIG.timeout
    });

    // Wait a bit for any dynamic content
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Extract all data in browser context
    const pageData = await page.evaluate(() => {
      // Color extraction - IMPROVED VERSION with visual weighting
      function extractColors() {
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

      // Typography extraction
      function extractTypography() {
        const fontFamilies = new Set();
        const fontSizes = {};

        ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 'button', 'span'].forEach(tag => {
          const elements = document.querySelectorAll(tag);
          if (elements.length > 0) {
            const el = elements[0];
            const computed = window.getComputedStyle(el);
            fontFamilies.add(computed.fontFamily);

            fontSizes[tag] = {
              px: computed.fontSize,
              weight: computed.fontWeight,
              lineHeight: computed.lineHeight,
              letterSpacing: computed.letterSpacing
            };
          }
        });

        return {
          fonts: Array.from(fontFamilies),
          sizes: fontSizes
        };
      }

      // Design system extraction
      function extractDesignPatterns() {
        const spacingValues = new Set();
        const borderRadii = new Set();
        const shadows = new Set();

        document.querySelectorAll('*').forEach(el => {
          const computed = window.getComputedStyle(el);

          // Spacing
          ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom'].forEach(prop => {
            const value = computed[prop];
            if (value && value !== '0px') {
              spacingValues.add(value);
            }
          });

          // Border radius
          if (computed.borderRadius && computed.borderRadius !== '0px') {
            borderRadii.add(computed.borderRadius);
          }

          // Shadows
          if (computed.boxShadow && computed.boxShadow !== 'none') {
            shadows.add(computed.boxShadow);
          }
        });

        return {
          spacing: Array.from(spacingValues).slice(0, 20),
          borderRadius: Array.from(borderRadii).slice(0, 10),
          shadows: Array.from(shadows).slice(0, 10)
        };
      }

      // CSS patterns
      function analyzeCSSPatterns() {
        const classes = new Set();

        document.querySelectorAll('*').forEach(el => {
          if (el.className && typeof el.className === 'string') {
            el.className.split(' ').forEach(cls => {
              if (cls.trim()) {
                classes.add(cls.trim());
              }
            });
          }
        });

        return {
          exampleClasses: Array.from(classes).slice(0, 25),
          totalClasses: classes.size
        };
      }

      // Content extraction
      function extractContent() {
        return {
          headlines: Array.from(document.querySelectorAll('h1, h2, .hero h1, [class*="hero"] h1, [class*="heading"]'))
            .map(el => ({
              text: (el.innerText || el.textContent || '').trim().substring(0, 150),
              tag: el.tagName.toLowerCase()
            }))
            .filter(h => h.text && h.text.length > 0)
            .slice(0, 8),

          subheadlines: Array.from(document.querySelectorAll('.hero p, [class*="hero"] p, h2 + p, h3 + p'))
            .map(el => (el.innerText || el.textContent || '').trim().substring(0, 200))
            .filter(text => text && text.length > 20)
            .slice(0, 5),

          bodyCopy: Array.from(document.querySelectorAll('p'))
            .map(p => (p.innerText || p.textContent || '').trim().substring(0, 400))
            .filter(text => text && text.split(' ').length > 15)
            .slice(0, 6),

          ctas: Array.from(document.querySelectorAll('button, a.btn, a.button, [class*="cta"], [class*="button"]'))
            .map(el => (el.innerText || el.textContent || '').trim().substring(0, 50))
            .filter(text => text && text.length > 0)
            .slice(0, 12),

          navigation: {
            primary: Array.from(document.querySelectorAll('nav a, header a'))
              .map(a => (a.innerText || a.textContent || '').trim())
              .filter(text => text && text.length < 30)
              .slice(0, 10),
            footer: Array.from(document.querySelectorAll('footer a'))
              .map(a => (a.innerText || a.textContent || '').trim())
              .filter(text => text && text.length < 30)
              .slice(0, 10)
          },

          metadata: {
            title: document.title || '',
            description: document.querySelector('meta[name="description"]')?.content || '',
            ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
            ogDescription: document.querySelector('meta[property="og:description"]')?.content || ''
          }
        };
      }

      // Linguistic analysis
      function analyzeLanguage(content) {
        const allText = [
          ...content.headlines.map(h => h.text),
          ...content.bodyCopy
        ].join(' ');

        const sentences = allText.match(/[^.!?]+[.!?]+/g) || [];
        const words = allText.split(/\s+/).filter(w => w.length > 0);

        return {
          sentenceCount: sentences.length,
          wordCount: words.length,
          avgWordsPerSentence: sentences.length > 0 ? words.length / sentences.length : 0,
          sampleSentences: sentences.slice(0, 10)
        };
      }

      const rawColors = extractColors();
      const typography = extractTypography();
      const designSystem = extractDesignPatterns();
      const cssPatterns = analyzeCSSPatterns();
      const content = extractContent();
      const linguistics = analyzeLanguage(content);

      return {
        url: window.location.href,
        rawColors,
        typography,
        designSystem,
        cssPatterns,
        content,
        linguistics,
        extractedAt: new Date().toISOString()
      };
    });

    // Post-process colors in Node.js context
    const processedColors = processExtractedColors(pageData.rawColors);

    // Add debug logging to see extraction results
    if (processedColors.all.length > 0) {
      console.log(`\n🎨 Color Extraction Results for ${url}:`);
      console.log(`   Total colors: ${processedColors.all.length}`);
      if (processedColors.primary) {
        console.log(`   Primary: ${processedColors.primary.hex} (${processedColors.primary.usage})`);
      }
      console.log(`   Top 5 by visual weight:`);
      processedColors.all.slice(0, 5).forEach((c, i) => {
        console.log(`   ${i + 1}. ${c.hex} - ${c.usage} (weight: ${c.visualWeight.toFixed(1)})`);
      });
    }

    return {
      ...pageData,
      colors: processedColors
    };

  } catch (error) {
    throw new Error(`Failed to scrape page ${url}: ${error.message}`);
  }
}

async function discoverLinks(page, baseUrl) {
  const links = await page.evaluate((base) => {
    const anchors = Array.from(document.querySelectorAll('a[href]'));
    return anchors.map(a => {
      try {
        return new URL(a.href, base).href;
      } catch {
        return null;
      }
    }).filter(Boolean);
  }, baseUrl);

  // Filter for internal links
  return links.filter(link =>
    isInternalLink(baseUrl, link) &&
    !shouldSkipUrl(link) &&
    link !== baseUrl
  );
}

function prioritizeLinks(links) {
  const priorityPatterns = [
    { pattern: /\/(about|about-us|company)/i, priority: 10 },
    { pattern: /\/(products?|services?)/i, priority: 9 },
    { pattern: /\/features?/i, priority: 8 },
    { pattern: /\/pricing/i, priority: 7 },
    { pattern: /\/blog\/[^/]+$/i, priority: 6 }, // Single blog post
  ];

  const scoredLinks = links.map(link => {
    let score = 0;
    for (const { pattern, priority } of priorityPatterns) {
      if (pattern.test(link)) {
        score = Math.max(score, priority);
      }
    }
    return { link, score };
  });

  // Sort by score and return unique links
  const uniqueLinks = [...new Set(scoredLinks.map(l => l.link))];
  return uniqueLinks.sort((a, b) => {
    const scoreA = scoredLinks.find(l => l.link === a)?.score || 0;
    const scoreB = scoredLinks.find(l => l.link === b)?.score || 0;
    return scoreB - scoreA;
  });
}

function aggregateData(pages) {
  // Combine data from all pages with aggressive limits
  const allRawColors = pages.flatMap(p => p.rawColors || []);
  const allClasses = pages.flatMap(p => p.cssPatterns?.exampleClasses || []);
  const allHeadlines = pages.flatMap(p => p.content?.headlines || []);
  const allBodyCopy = pages.flatMap(p => p.content?.bodyCopy || []);
  const allCtas = pages.flatMap(p => p.content?.ctas || []);

  // Deduplicate and sort colors by visual weight (not frequency)
  const colorMap = new Map();
  allRawColors.forEach(color => {
    const key = color.hex;
    if (colorMap.has(key)) {
      const existing = colorMap.get(key);
      existing.visualWeight += color.visualWeight;
      existing.frequency += color.frequency;
      // Merge usage types
      const mergedTypes = new Set([...existing.usageTypes, ...color.usageTypes]);
      existing.usageTypes = Array.from(mergedTypes);
    } else {
      colorMap.set(key, { ...color });
    }
  });

  // Sort by visual weight and process
  const aggregatedRawColors = Array.from(colorMap.values())
    .sort((a, b) => b.visualWeight - a.visualWeight);

  // Process the aggregated colors
  const processedColors = processExtractedColors(aggregatedRawColors);

  return {
    colors: processedColors,
    typography: pages[0]?.typography || {},
    designSystem: pages[0]?.designSystem || {},
    cssPatterns: {
      exampleClasses: [...new Set(allClasses)].slice(0, 25),
      totalClasses: allClasses.length
    },
    content: {
      headlines: allHeadlines.slice(0, 12), // Limit aggregated headlines
      bodyCopy: allBodyCopy.slice(0, 8), // Limit aggregated body copy
      ctas: [...new Set(allCtas)].slice(0, 15), // Limit unique CTAs
      navigation: pages[0]?.content?.navigation || {},
      metadata: pages[0]?.content?.metadata || {}
    },
    linguistics: {
      totalSentences: pages.reduce((sum, p) => sum + (p.linguistics?.sentenceCount || 0), 0),
      totalWords: pages.reduce((sum, p) => sum + (p.linguistics?.wordCount || 0), 0),
      sampleSentences: pages.flatMap(p => p.linguistics?.sampleSentences || []).slice(0, 8)
    }
  };
}
