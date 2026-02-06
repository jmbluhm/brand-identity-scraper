/**
 * Express server for Brand Identity Extractor
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { scrapeWebsite } from './services/scraper.js';
import { analyzeWithChunking } from './services/chunkedAnalyzer.js';
import { generateMarkdown } from './services/formatter.js';
import { getCached, setCached, clearCache, getCacheStats } from './services/cache.js';
import { validateUrl, normalizeUrl } from './utils/urlHelpers.js';
import { handleError } from './utils/errorHandler.js';

dotenv.config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    cache: getCacheStats(),
    env: {
      nodeEnv: process.env.NODE_ENV,
      cacheEnabled: process.env.ENABLE_CACHE,
      maxPages: process.env.MAX_PAGES_TO_SCRAPE
    }
  });
});

// Main extraction endpoint
app.post('/api/extract-brand', async (req, res) => {
  const startTime = Date.now();

  try {
    const { url } = req.body;

    // Validate URL
    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'URL is required'
      });
    }

    if (!validateUrl(url)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid URL format. Please provide a valid HTTP or HTTPS URL.'
      });
    }

    const normalizedUrl = normalizeUrl(url);
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Processing: ${normalizedUrl}`);
    console.log('='.repeat(60));

    // Check cache
    const cached = getCached(normalizedUrl);
    if (cached) {
      console.log(`✓ Returning cached result (${Date.now() - startTime}ms)`);
      return res.json({
        ...cached,
        processingTime: Date.now() - startTime
      });
    }

    // Phase 1: Scraping
    console.log('\n[1/3] SCRAPING WEBSITE');
    console.log('-'.repeat(60));
    const scrapedData = await scrapeWebsite(normalizedUrl);

    if (!scrapedData || !scrapedData.aggregatedData) {
      throw new Error('Scraping failed - no data extracted');
    }

    console.log(`✓ Scraped ${scrapedData.additionalPages.length + 1} pages successfully`);

    // Phase 2: AI Analysis
    console.log('\n[2/3] ANALYZING WITH AI');
    console.log('-'.repeat(60));
    const analysisResult = await analyzeWithChunking(scrapedData);

    if (!analysisResult.success) {
      throw new Error('AI analysis failed');
    }

    // Phase 3: Markdown Generation
    console.log('\n[3/3] GENERATING MARKDOWN');
    console.log('-'.repeat(60));
    const markdown = generateMarkdown(analysisResult.brandIdentity);
    console.log(`✓ Generated ${markdown.length} characters of markdown`);

    const result = {
      success: true,
      brandIdentity: analysisResult.brandIdentity,
      markdown,
      usage: analysisResult.usage,
      chunksAnalyzed: analysisResult.chunksAnalyzed,
      extractedAt: new Date().toISOString(),
      processingTime: Date.now() - startTime,
      fromCache: false
    };

    // Cache result
    setCached(normalizedUrl, result);

    console.log(`\n${'='.repeat(60)}`);
    console.log(`✓ COMPLETE in ${(result.processingTime / 1000).toFixed(2)}s`);
    console.log(`  Cost: $${analysisResult.usage.estimatedCost}`);
    console.log('='.repeat(60) + '\n');

    res.json(result);

  } catch (error) {
    console.error('\n✗ ERROR:', error.message);
    console.error('='.repeat(60) + '\n');
    handleError(error, res);
  }
});

// Cache management endpoints (for development)
app.post('/api/cache/clear', (req, res) => {
  const { url } = req.body;
  clearCache(url);
  res.json({
    success: true,
    message: url ? `Cache cleared for ${url}` : 'Entire cache cleared'
  });
});

app.get('/api/cache/stats', (req, res) => {
  res.json(getCacheStats());
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║  Brand Identity Extractor Server            ║
║  Running on http://localhost:${PORT}          ║
╚══════════════════════════════════════════════╝

Environment: ${process.env.NODE_ENV || 'development'}
OpenAI Model: ${process.env.OPENAI_MODEL || 'gpt-5.2-2025-12-11'}
Cache Enabled: ${process.env.ENABLE_CACHE || 'true'}
Max Pages to Scrape: ${process.env.MAX_PAGES_TO_SCRAPE || '5'}

Ready to extract brand identities! 🎨
  `);
});
