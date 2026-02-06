/**
 * OpenAI integration for brand identity analysis
 */

import { openai, MODEL_CONFIG } from '../config/openai.js';
import { COMPACT_SYSTEM_PROMPT, buildCompactPrompt } from '../prompts/compactPrompt.js';
import { AnalysisError } from '../utils/errorHandler.js';
import { compressScrapedData, estimateTokenCount, aggressiveCompress } from './dataCompressor.js';

export async function analyzeBrandIdentity(scrapedData) {
  console.log('Starting AI analysis...');

  try {
    // Compress scraped data to reduce token usage
    let compressedData = compressScrapedData(scrapedData);
    let estimatedTokens = estimateTokenCount(compressedData);

    console.log(`Estimated input tokens: ${estimatedTokens}`);

    // If still too large, apply aggressive compression
    if (estimatedTokens > 10000) {
      compressedData = aggressiveCompress(compressedData, 8000);
      estimatedTokens = estimateTokenCount(compressedData);
      console.log(`After aggressive compression: ${estimatedTokens} tokens`);
    }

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
      response_format: { type: 'json_object' }, // Force JSON mode
    });

    const content = completion.choices[0].message.content;
    let brandIdentity;

    try {
      brandIdentity = JSON.parse(content);
    } catch (parseError) {
      console.error('Failed to parse OpenAI response as JSON:', parseError);
      throw new AnalysisError('AI returned invalid JSON', parseError);
    }

    // Validate structure
    validateBrandIdentity(brandIdentity);

    // Calculate usage stats
    const usage = {
      promptTokens: completion.usage.prompt_tokens,
      completionTokens: completion.usage.completion_tokens,
      totalTokens: completion.usage.total_tokens,
      estimatedCost: calculateCost(completion.usage)
    };

    console.log(`✓ Analysis complete. Tokens: ${usage.totalTokens}, Cost: $${usage.estimatedCost}`);

    return {
      success: true,
      brandIdentity,
      usage
    };

  } catch (error) {
    console.error('OpenAI API Error:', error);

    if (error instanceof AnalysisError) {
      throw error;
    }

    // Handle specific OpenAI errors
    if (error.status === 401) {
      throw new AnalysisError('Invalid OpenAI API key');
    } else if (error.status === 429) {
      throw new AnalysisError('OpenAI rate limit exceeded. Please try again later.');
    } else if (error.status === 500) {
      throw new AnalysisError('OpenAI service error. Please try again later.');
    }

    throw new AnalysisError(`Brand analysis failed: ${error.message}`, error);
  }
}

function calculateCost(usage) {
  // GPT-5.2 pricing
  // Input: $1.75 per 1M tokens
  // Output: $14.00 per 1M tokens
  const inputCost = (usage.prompt_tokens / 1_000_000) * 1.75;
  const outputCost = (usage.completion_tokens / 1_000_000) * 14.00;
  return (inputCost + outputCost).toFixed(4);
}

function validateBrandIdentity(data) {
  // Validate required top-level fields
  const required = [
    'brandName',
    'domain',
    'colorPalette',
    'typography',
    'brandVoice',
    'visualDesignPrinciples',
    'technicalPatterns',
    'metadata'
  ];

  for (const field of required) {
    if (!data[field]) {
      throw new AnalysisError(`Missing required field in AI response: ${field}`);
    }
  }

  // Validate hex codes in color palette
  const hexPattern = /^#[0-9A-F]{6}$/i;

  function checkHexCodes(obj, path = '') {
    for (const [key, value] of Object.entries(obj)) {
      const currentPath = path ? `${path}.${key}` : key;

      if (key === 'hex' && typeof value === 'string') {
        if (!hexPattern.test(value)) {
          console.warn(`Invalid hex code at ${currentPath}: ${value}`);
          // Don't throw, just warn - AI might use short hex codes
        }
      } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        checkHexCodes(value, currentPath);
      } else if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (typeof item === 'object' && item !== null) {
            checkHexCodes(item, `${currentPath}[${index}]`);
          }
        });
      }
    }
  }

  try {
    checkHexCodes(data.colorPalette, 'colorPalette');
  } catch (error) {
    console.warn('Hex code validation warning:', error.message);
  }

  return true;
}
