/**
 * Removes duplicate or very similar strings from an array
 */
function deduplicateText(texts, maxSimilarity = 0.8) {
  if (!texts || texts.length === 0) return [];

  const unique = [];

  for (const text of texts) {
    const trimmed = text.trim();
    if (!trimmed) continue;

    // Check if this text is too similar to existing ones
    let isSimilar = false;
    for (const existing of unique) {
      const similarity = calculateSimilarity(trimmed.toLowerCase(), existing.toLowerCase());
      if (similarity > maxSimilarity) {
        isSimilar = true;
        break;
      }
    }

    if (!isSimilar) {
      unique.push(trimmed);
    }
  }

  return unique;
}

/**
 * Simple similarity check (Jaccard index on words)
 */
function calculateSimilarity(str1, str2) {
  const words1 = new Set(str1.split(/\s+/));
  const words2 = new Set(str2.split(/\s+/));

  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);

  return intersection.size / union.size;
}

/**
 * Compress color data - handles new visual weight structure
 */
function compressColorData(colorData) {
  if (!colorData) return [];

  // Handle both new structure (with categories) and old structure (flat array)
  const colors = colorData.all || colorData || [];

  // Return compressed format optimized for AI analysis
  return {
    // Primary color with full context
    primary: colorData.primary ? {
      hex: colorData.primary.hex,
      usage: colorData.primary.usage,
      weight: Math.round(colorData.primary.visualWeight || 0)
    } : null,

    // Secondary colors (top 3)
    secondary: (colorData.secondary || []).slice(0, 3).map(c => ({
      hex: c.hex,
      usage: c.usage
    })),

    // All colors by visual weight (top 15 for AI context)
    all: colors.slice(0, 15).map(color => ({
      hex: color.hex,
      usage: color.usage || color.usageString || 'unknown',
      weight: Math.round(color.visualWeight || 0)
    })),

    // Text colors (if categorized)
    text: (colorData.text || []).slice(0, 3).map(c => c.hex),

    // Background colors (if categorized)
    backgrounds: (colorData.background || []).slice(0, 3).map(c => c.hex)
  };
}

/**
 * Compresses and optimizes scraped data for OpenAI API
 * Removes redundant information while preserving essential brand identity data
 */
export function compressScrapedData(scrapedData) {
  // Deduplicate text content to remove redundancy
  const headlines = scrapedData.aggregatedData?.content?.headlines || [];
  const headlineTexts = headlines.map(h => typeof h === 'string' ? h : h.text).filter(Boolean);

  const bodyCopy = scrapedData.aggregatedData?.content?.bodyCopy || [];
  const ctas = scrapedData.aggregatedData?.content?.ctas || [];

  const compressed = {
    url: scrapedData.homepage?.url || '',
    pagesAnalyzed: (scrapedData.additionalPages?.length || 0) + 1,

    // Compress colors - NEW: Use visual weight structure with categorization
    colors: compressColorData(scrapedData.aggregatedData?.colors),

    // Compress typography - keep only unique fonts and key sizes
    typography: {
      fonts: [...new Set(scrapedData.aggregatedData?.typography?.fonts || [])].slice(0, 3),
      sizes: {
        h1: scrapedData.aggregatedData?.typography?.sizes?.h1?.px || '',
        h2: scrapedData.aggregatedData?.typography?.sizes?.h2?.px || '',
        body: scrapedData.aggregatedData?.typography?.sizes?.p?.px || '',
      }
    },

    // Compress design system - keep only unique values
    design: {
      spacing: [...new Set(scrapedData.aggregatedData?.designSystem?.spacing || [])].slice(0, 10),
      radius: [...new Set(scrapedData.aggregatedData?.designSystem?.borderRadius || [])].slice(0, 5),
      shadows: scrapedData.aggregatedData?.designSystem?.shadows?.slice(0, 3) || []
    },

    // Compress CSS patterns - keep representative samples only
    css: {
      classes: scrapedData.aggregatedData?.cssPatterns?.exampleClasses?.slice(0, 20) || []
    },

    // Compress content - deduplicate and keep essential text samples
    content: {
      headlines: deduplicateText(headlineTexts, 0.7).slice(0, 8),
      subheads: deduplicateText(scrapedData.aggregatedData?.content?.subheadlines || [], 0.7).slice(0, 4),
      body: deduplicateText(bodyCopy, 0.8).slice(0, 5),
      ctas: [...new Set(ctas)].slice(0, 10), // Simple dedup for CTAs
      nav: [...new Set(scrapedData.aggregatedData?.content?.navigation?.primary || [])].slice(0, 6)
    },

    // Compress linguistics - keep only summary stats
    linguistics: {
      totalWords: scrapedData.aggregatedData?.linguistics?.totalWords || 0,
      sentences: deduplicateText(scrapedData.aggregatedData?.linguistics?.sampleSentences || [], 0.8).slice(0, 5)
    },

    // Keep metadata (compact version)
    meta: {
      title: scrapedData.aggregatedData?.content?.metadata?.title || '',
      desc: scrapedData.aggregatedData?.content?.metadata?.description || ''
    }
  };

  return compressed;
}

/**
 * Calculates approximate token count for the compressed data
 * Uses improved heuristics for better accuracy
 */
export function estimateTokenCount(compressedData) {
  const jsonString = JSON.stringify(compressedData);

  // Improved token estimation:
  // - JSON structure tokens (brackets, braces, colons, commas)
  // - String content tokens
  // - Numbers are typically 1 token each

  // Count structural characters
  const structuralChars = (jsonString.match(/[{}\[\]:,]/g) || []).length;

  // Estimate content tokens (more accurate than simple division)
  // Average token is ~3.5 characters for natural text
  // JSON keys and values are more compact, so use 3.8 as multiplier
  const contentLength = jsonString.length - structuralChars;
  const contentTokens = Math.ceil(contentLength / 3.8);

  // Structural characters are often bundled, estimate as 1 token per 2 chars
  const structuralTokens = Math.ceil(structuralChars / 2);

  return contentTokens + structuralTokens;
}

/**
 * Further reduces data if token count is too high
 * Uses progressive compression until target is reached
 */
export function aggressiveCompress(compressedData, targetTokens = 8000) {
  let currentTokens = estimateTokenCount(compressedData);

  if (currentTokens <= targetTokens) {
    return compressedData;
  }

  console.log(`Data too large (${currentTokens} tokens), applying aggressive compression...`);

  // Progressive reduction - deep clone to avoid mutation
  const aggressive = JSON.parse(JSON.stringify(compressedData));

  // Level 1: Reduce quantities
  // Handle new color structure
  if (aggressive.colors.all) {
    aggressive.colors.all = aggressive.colors.all.slice(0, 10);
    aggressive.colors.secondary = aggressive.colors.secondary.slice(0, 2);
  } else if (Array.isArray(aggressive.colors)) {
    aggressive.colors = aggressive.colors.slice(0, 12);
  }

  aggressive.content.headlines = aggressive.content.headlines.slice(0, 5);
  aggressive.content.subheads = aggressive.content.subheads.slice(0, 2);
  aggressive.content.body = aggressive.content.body.slice(0, 3);
  aggressive.content.ctas = aggressive.content.ctas.slice(0, 8);
  aggressive.content.nav = aggressive.content.nav.slice(0, 4);
  aggressive.design.spacing = aggressive.design.spacing.slice(0, 6);
  aggressive.design.radius = aggressive.design.radius.slice(0, 3);
  aggressive.design.shadows = aggressive.design.shadows.slice(0, 2);
  aggressive.css.classes = aggressive.css.classes.slice(0, 12);
  aggressive.linguistics.sentences = aggressive.linguistics.sentences.slice(0, 3);

  currentTokens = estimateTokenCount(aggressive);

  // Level 2: If still too large, truncate long text
  if (currentTokens > targetTokens) {
    console.log(`Still ${currentTokens} tokens, applying text truncation...`);

    aggressive.content.body = aggressive.content.body.map(text => text.substring(0, 200));
    aggressive.content.subheads = aggressive.content.subheads.map(text => text.substring(0, 150));
    aggressive.linguistics.sentences = aggressive.linguistics.sentences.map(text => text.substring(0, 100));

    currentTokens = estimateTokenCount(aggressive);
  }

  // Level 3: If STILL too large, remove non-essential fields
  if (currentTokens > targetTokens) {
    console.log(`Still ${currentTokens} tokens, removing non-essential data...`);

    // Remove linguistics entirely
    delete aggressive.linguistics;

    // Further reduce colors
    if (aggressive.colors.all) {
      aggressive.colors.all = aggressive.colors.all.slice(0, 8);
      aggressive.colors.secondary = aggressive.colors.secondary.slice(0, 1);
      aggressive.colors.text = aggressive.colors.text?.slice(0, 2);
      aggressive.colors.backgrounds = aggressive.colors.backgrounds?.slice(0, 2);
    } else if (Array.isArray(aggressive.colors)) {
      aggressive.colors = aggressive.colors.slice(0, 8);
    }

    // Further reduce design samples
    aggressive.design.spacing = aggressive.design.spacing.slice(0, 4);
    aggressive.design.shadows = aggressive.design.shadows.slice(0, 1);

    // Reduce CSS classes
    aggressive.css.classes = aggressive.css.classes.slice(0, 8);

    currentTokens = estimateTokenCount(aggressive);
  }

  console.log(`After aggressive compression: ${currentTokens} tokens`);

  return aggressive;
}
