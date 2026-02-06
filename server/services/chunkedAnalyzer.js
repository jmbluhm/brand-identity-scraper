/**
 * Chunked analysis service for handling large websites
 * Splits pages into manageable chunks, analyzes separately, and merges results
 */

import { openai, MODEL_CONFIG } from '../config/openai.js';
import { COMPACT_SYSTEM_PROMPT, buildCompactPrompt } from '../prompts/compactPrompt.js';
import { AnalysisError } from '../utils/errorHandler.js';
import { compressScrapedData, estimateTokenCount, aggressiveCompress } from './dataCompressor.js';
import { processExtractedColors } from '../utils/colorExtraction-improved.js';

// Conservative token limits (leaving room for system prompt + response)
const SAFE_INPUT_TOKEN_LIMIT = 15000; // Conservative limit for input
const AGGRESSIVE_COMPRESSION_THRESHOLD = 12000;
const PAGES_PER_CHUNK = 3; // Homepage + 2 additional pages per chunk

/**
 * Main entry point - determines if chunking is needed and orchestrates analysis
 */
export async function analyzeWithChunking(scrapedData) {
  console.log('Starting chunked analysis...');

  try {
    // First, try to analyze all data at once
    const compressedData = compressScrapedData(scrapedData);
    const estimatedTokens = estimateTokenCount(compressedData);

    console.log(`Initial estimate: ${estimatedTokens} tokens`);

    // If data fits within safe limits, do single-pass analysis
    if (estimatedTokens <= AGGRESSIVE_COMPRESSION_THRESHOLD) {
      console.log('Data fits in single chunk, using standard analysis');
      return await analyzeSingleChunk(scrapedData);
    }

    // Data is too large, need chunked analysis
    console.log('Data exceeds safe limits, switching to chunked analysis');
    return await analyzeInChunks(scrapedData);

  } catch (error) {
    console.error('Chunked analysis error:', error);
    throw error;
  }
}

/**
 * Analyze all data in a single pass (with compression if needed)
 */
async function analyzeSingleChunk(scrapedData) {
  let compressedData = compressScrapedData(scrapedData);
  let estimatedTokens = estimateTokenCount(compressedData);

  // Apply aggressive compression if needed
  if (estimatedTokens > AGGRESSIVE_COMPRESSION_THRESHOLD) {
    console.log('Applying aggressive compression...');
    compressedData = aggressiveCompress(compressedData, 10000);
    estimatedTokens = estimateTokenCount(compressedData);
    console.log(`After aggressive compression: ${estimatedTokens} tokens`);
  }

  // Check if still too large
  if (estimatedTokens > SAFE_INPUT_TOKEN_LIMIT) {
    throw new AnalysisError(
      'Content too large even after compression. Try analyzing a simpler page or contact support.'
    );
  }

  const result = await performAnalysis(compressedData);

  return {
    success: true,
    brandIdentity: result.brandIdentity,
    usage: result.usage
  };
}

/**
 * Split pages into chunks and analyze each separately
 */
async function analyzeInChunks(scrapedData) {
  const chunks = createChunks(scrapedData);
  console.log(`Split into ${chunks.length} chunks for analysis`);

  const chunkResults = [];
  let totalUsage = {
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
    estimatedCost: 0
  };

  // Analyze each chunk
  for (let i = 0; i < chunks.length; i++) {
    console.log(`Analyzing chunk ${i + 1}/${chunks.length}...`);

    try {
      const result = await analyzeSingleChunk(chunks[i]);
      chunkResults.push(result.brandIdentity);

      // Accumulate usage stats
      totalUsage.promptTokens += result.usage.promptTokens;
      totalUsage.completionTokens += result.usage.completionTokens;
      totalUsage.totalTokens += result.usage.totalTokens;
      totalUsage.estimatedCost = (parseFloat(totalUsage.estimatedCost) + parseFloat(result.usage.estimatedCost)).toFixed(4);

    } catch (error) {
      console.error(`Chunk ${i + 1} failed:`, error.message);
      // Continue with other chunks rather than failing completely
      console.log('Continuing with remaining chunks...');
    }
  }

  if (chunkResults.length === 0) {
    throw new AnalysisError('All chunks failed to analyze. The website may be too complex.');
  }

  // Merge results from all chunks
  console.log(`Merging ${chunkResults.length} chunk results...`);
  const mergedIdentity = mergeChunkResults(chunkResults);

  return {
    success: true,
    brandIdentity: mergedIdentity,
    usage: totalUsage,
    chunksAnalyzed: chunkResults.length
  };
}

/**
 * Split scraped data into smaller chunks
 */
function createChunks(scrapedData) {
  const chunks = [];
  const homepage = scrapedData.homepage;
  const additionalPages = scrapedData.additionalPages || [];

  // Always include homepage in first chunk
  let currentChunk = {
    homepage: homepage,
    additionalPages: [],
    aggregatedData: null
  };

  // Add additional pages to chunks
  for (let i = 0; i < additionalPages.length; i++) {
    currentChunk.additionalPages.push(additionalPages[i]);

    // If chunk reaches max size or this is the last page, finalize it
    if (currentChunk.additionalPages.length >= PAGES_PER_CHUNK - 1 || i === additionalPages.length - 1) {
      // Aggregate data for this chunk
      currentChunk.aggregatedData = aggregateChunkData([
        currentChunk.homepage,
        ...currentChunk.additionalPages
      ]);

      chunks.push(currentChunk);

      // Start new chunk (reuse homepage for context, but with lower weight)
      if (i < additionalPages.length - 1) {
        currentChunk = {
          homepage: homepage,
          additionalPages: [],
          aggregatedData: null
        };
      }
    }
  }

  // If we only have homepage, create a single chunk
  if (chunks.length === 0) {
    currentChunk.aggregatedData = aggregateChunkData([homepage]);
    chunks.push(currentChunk);
  }

  return chunks;
}

/**
 * Aggregate data for a specific chunk of pages
 */
function aggregateChunkData(pages) {
  // Similar to the original aggregateData function but for a subset
  const allRawColors = pages.flatMap(p => p.rawColors || p.colors?.all || []);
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
      existing.visualWeight += (color.visualWeight || 0);
      existing.frequency += (color.frequency || 1);
      // Merge usage types
      if (color.usageTypes && existing.usageTypes) {
        const mergedTypes = new Set([...existing.usageTypes, ...color.usageTypes]);
        existing.usageTypes = Array.from(mergedTypes);
      }
    } else {
      colorMap.set(key, { ...color });
    }
  });

  // Sort by visual weight and process
  const aggregatedRawColors = Array.from(colorMap.values())
    .sort((a, b) => (b.visualWeight || 0) - (a.visualWeight || 0));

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
      headlines: allHeadlines.slice(0, 12),
      bodyCopy: allBodyCopy.slice(0, 8),
      ctas: [...new Set(allCtas)].slice(0, 15),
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

/**
 * Perform actual OpenAI API call for analysis
 */
async function performAnalysis(compressedData) {
  const completion = await openai.chat.completions.create({
    model: MODEL_CONFIG.model,
    messages: [
      {
        role: 'system',
        content: COMPACT_SYSTEM_PROMPT
      },
      {
        role: 'user',
        content: buildCompactPrompt(compressedData)
      }
    ],
    temperature: MODEL_CONFIG.temperature,
    max_completion_tokens: MODEL_CONFIG.max_tokens,
    response_format: { type: 'json_object' },
  });

  const content = completion.choices[0].message.content;
  let brandIdentity;

  try {
    brandIdentity = JSON.parse(content);
  } catch (parseError) {
    console.error('Failed to parse OpenAI response as JSON:', parseError);
    throw new AnalysisError('AI returned invalid JSON', parseError);
  }

  const usage = {
    promptTokens: completion.usage.prompt_tokens,
    completionTokens: completion.usage.completion_tokens,
    totalTokens: completion.usage.total_tokens,
    estimatedCost: calculateCost(completion.usage)
  };

  return { brandIdentity, usage };
}

/**
 * Merge results from multiple chunk analyses into a coherent brand identity
 */
function mergeChunkResults(chunkResults) {
  if (chunkResults.length === 1) {
    return chunkResults[0];
  }

  // Use first chunk as base
  const merged = { ...chunkResults[0] };

  // Merge colors - combine and deduplicate
  const colorMap = new Map();
  chunkResults.forEach(chunk => {
    const colors = chunk.colorPalette?.primary?.colors || [];
    colors.forEach(color => {
      if (!colorMap.has(color.hex)) {
        colorMap.set(color.hex, color);
      }
    });
  });

  // Take most common colors from all chunks
  if (merged.colorPalette?.primary) {
    merged.colorPalette.primary.colors = Array.from(colorMap.values()).slice(0, 5);
  }

  // Merge typography - prefer most detailed
  const allFonts = new Set();
  chunkResults.forEach(chunk => {
    const primary = chunk.typography?.primaryFont;
    const secondary = chunk.typography?.secondaryFont;
    if (primary) allFonts.add(primary);
    if (secondary) allFonts.add(secondary);
  });

  if (merged.typography) {
    const fonts = Array.from(allFonts);
    merged.typography.primaryFont = fonts[0] || merged.typography.primaryFont;
    if (fonts.length > 1) {
      merged.typography.secondaryFont = fonts[1];
    }
  }

  // Merge voice - combine key characteristics
  const allTones = new Set();
  const allCharacteristics = new Set();

  chunkResults.forEach(chunk => {
    chunk.brandVoice?.tone?.forEach(t => allTones.add(t));
    chunk.brandVoice?.characteristics?.forEach(c => allCharacteristics.add(c));
  });

  if (merged.brandVoice) {
    merged.brandVoice.tone = Array.from(allTones).slice(0, 5);
    merged.brandVoice.characteristics = Array.from(allCharacteristics).slice(0, 6);
  }

  // Merge messaging - combine unique themes
  const allThemes = new Set();
  chunkResults.forEach(chunk => {
    chunk.brandVoice?.messagingThemes?.forEach(t => allThemes.add(t));
  });

  if (merged.brandVoice?.messagingThemes) {
    merged.brandVoice.messagingThemes = Array.from(allThemes).slice(0, 5);
  }

  // Add metadata about merge
  merged.metadata = {
    ...merged.metadata,
    chunksAnalyzed: chunkResults.length,
    analysisMerged: true
  };

  return merged;
}

function calculateCost(usage) {
  // GPT-5.2 pricing
  const inputCost = (usage.prompt_tokens / 1_000_000) * 1.75;
  const outputCost = (usage.completion_tokens / 1_000_000) * 14.00;
  return (inputCost + outputCost).toFixed(4);
}
