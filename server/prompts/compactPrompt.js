/**
 * Compact OpenAI prompt for brand analysis
 * Uses compressed data format to minimize token usage
 */

export const COMPACT_SYSTEM_PROMPT = `You are an expert brand strategist. Analyze website data and generate detailed brand identity guidelines in JSON format.

Focus on:
- Color palette (primary, secondary, accent, text, semantic colors)
- Typography (fonts, sizes, hierarchy)
- Brand voice (tone, characteristics, formality, sentence structure)
- Visual design (aesthetic, spacing, shapes, shadows)
- Technical patterns (CSS methodology, framework, naming)
- Writing guidelines (dos, don'ts, examples)

Be specific and evidence-based. Include confidence scores and reasoning.`;

export function buildCompactPrompt(compressedData) {
  // Format colors for better AI understanding
  const colorSection = formatColorsForAI(compressedData.colors);

  return `Analyze this website and return a complete brand identity as JSON.

WEBSITE: ${compressedData.url}
PAGES: ${compressedData.pagesAnalyzed}

${colorSection}

TYPOGRAPHY:
Fonts: ${compressedData.typography.fonts.join(', ')}
Sizes: H1=${compressedData.typography.sizes.h1}, H2=${compressedData.typography.sizes.h2}, Body=${compressedData.typography.sizes.body}

DESIGN SYSTEM:
Spacing: ${compressedData.design.spacing.join(', ')}
Border Radius: ${compressedData.design.radius.join(', ')}

CSS CLASSES (samples):
${compressedData.css.classes.slice(0, 15).join(', ')}

CONTENT SAMPLES:

Headlines:
${compressedData.content.headlines.slice(0, 6).map((h, i) => `${i + 1}. ${h}`).join('\n')}

Body Copy:
${compressedData.content.body.slice(0, 4).map((b, i) => `${i + 1}. ${b.substring(0, 200)}...`).join('\n')}

CTAs:
${compressedData.content.ctas.slice(0, 8).join(', ')}

Navigation: ${compressedData.content.nav.join(', ')}

Sample Sentences:
${compressedData.linguistics.sentences.slice(0, 4).join(' ')}

---

Return JSON with this structure (be specific, not generic):
{
  "brandName": "string",
  "domain": "string",
  "confidenceScore": {"overall": 1-10, "colorPalette": 1-10, "typography": 1-10, "brandVoice": 1-10, "technicalPatterns": 1-10, "reasoning": "string"},
  "colorPalette": {
    "primary": {"hex": "#HEX", "rgb": "rgb()", "usage": "string", "confidence": "high|medium|low", "reasoning": "string"},
    "secondary": [{"hex": "#HEX", "rgb": "rgb()", "usage": "string"}],
    "accent": [{"hex": "#HEX", "rgb": "rgb()", "usage": "string"}],
    "text": {"heading": {"hex": "#HEX", "usage": "string"}, "body": {"hex": "#HEX", "usage": "string"}, "muted": {"hex": "#HEX", "usage": "string"}, "link": {"default": {"hex": "#HEX"}, "hover": {"hex": "#HEX"}}},
    "backgrounds": {"primary": {"hex": "#HEX", "usage": "string"}, "secondary": {"hex": "#HEX", "usage": "string"}, "surface": {"hex": "#HEX", "usage": "string"}},
    "semantic": {"success": {"hex": "#HEX", "usage": "string"}, "warning": {"hex": "#HEX", "usage": "string"}, "error": {"hex": "#HEX", "usage": "string"}, "info": {"hex": "#HEX", "usage": "string"}},
    "colorTheory": {"scheme": "string", "temperature": "string", "saturation": "string", "accessibility": {"textContrast": "string", "issues": []}},
    "usageGuidelines": {"dos": [], "donts": []}
  },
  "typography": {
    "fontFamilies": {"heading": {"family": "string", "weights": [], "source": "string", "url": "string", "usage": "string", "characteristics": "string"}, "body": {}, "mono": {}},
    "scale": {"h1": {"desktop": {"px": "string", "rem": "string", "tailwind": "string"}, "mobile": {}, "lineHeight": "string", "fontWeight": "string", "letterSpacing": "string", "usage": "string"}, "h2": {}, "body": {}},
    "hierarchy": {"system": "string", "ratio": "string", "reasoning": "string"},
    "usageGuidelines": {"dos": [], "donts": [], "pairing": "string"}
  },
  "brandVoice": {
    "summary": "string (2-3 sentences)",
    "tone": {"primary": "string", "secondary": "string", "consistency": "string"},
    "characteristics": [{"trait": "string", "evidence": [], "manifestation": "string"}],
    "formality": {"level": 1-5, "scale": "string", "reasoning": "string", "examples": {"formal": [], "casual": []}},
    "sentence": {"avgLength": "string", "structure": "string", "variation": "string", "examples": {"short": [], "long": []}},
    "vocabulary": {"level": "string", "jargon": {"usage": "string", "type": "string", "examples": []}, "complexity": "string", "exclusions": []},
    "punctuation": {"exclamations": "string", "questions": "string", "dashes": "string", "semicolons": "string", "ellipses": "string", "style": "string"},
    "rhetoric": {"devices": [], "humor": {"present": true|false, "style": "string", "examples": []}, "emojis": {"used": true|false, "frequency": "string", "examples": []}, "storytelling": {"present": true|false, "style": "string", "examples": []}},
    "perspective": {"person": "string", "consistency": "string", "inclusive": "string"},
    "voice": {"activeVsPassive": "string", "contractions": {"used": true|false, "frequency": "string", "examples": []}, "imperatives": {"frequency": "string", "examples": []}},
    "sentiment": {"overall": "string", "approach": "string", "emotionalWords": [], "framing": "string"},
    "specialty": {"microcopy": {"style": "string", "examples": {}}, "ctas": {"pattern": "string", "length": "string", "examples": []}}
  },
  "voiceExamples": {"exemplary": [{"text": "string", "page": "string", "why": "string"}], "transformations": [{"offBrand": "string", "onBrand": "string", "explanation": "string"}]},
  "writingGuidelines": {"dos": [], "donts": [], "templates": {}},
  "visualDesignPrinciples": {"aesthetic": {"primary": "string", "secondary": "string", "influences": "string", "reasoning": "string"}, "designLanguage": {"spacing": {}, "shapes": {}, "elevation": {}, "animation": {}}, "layoutPatterns": {}, "consistency": {}},
  "technicalPatterns": {"cssArchitecture": {}, "framework": {}, "namingConventions": {}, "componentPatterns": [], "accessibility": {}, "responsiveness": {}, "implementationNotes": {}},
  "messagingThemes": {"corePillars": [], "valuePropositions": [], "audienceSignals": {}, "differentiation": {}},
  "recommendations": {"strengthsToLeverage": [], "opportunities": [], "contentCreation": {}},
  "metadata": {"pagesAnalyzed": ${compressedData.pagesAnalyzed}, "totalWordsAnalyzed": ${compressedData.linguistics.totalWords}, "uniqueColorsExtracted": ${countColors(compressedData.colors)}, "fontsDetected": ${compressedData.typography.fonts.length}, "extractionQuality": "string", "limitations": []}
}

IMPORTANT: Return ONLY the JSON object. Be specific and reference actual examples from the data. Use null for fields with insufficient data.`;
}

/**
 * Format colors for AI with clear categorization
 */
function formatColorsForAI(colors) {
  // Handle both new structure (object with categories) and old structure (array)
  if (!colors) return 'COLORS: None extracted';

  // New structure with categorization
  if (colors.primary || colors.all) {
    const lines = ['COLORS (Extracted with visual prominence weighting):'];

    // Primary color - most important!
    if (colors.primary) {
      lines.push(`\nPRIMARY BRAND COLOR (highest visual weight):`);
      lines.push(`  ${colors.primary.hex} - Used for: ${colors.primary.usage} (weight: ${colors.primary.weight})`);
    }

    // Secondary colors
    if (colors.secondary && colors.secondary.length > 0) {
      lines.push(`\nSECONDARY COLORS:`);
      colors.secondary.forEach(c => {
        lines.push(`  ${c.hex} - ${c.usage}`);
      });
    }

    // Text colors
    if (colors.text && colors.text.length > 0) {
      lines.push(`\nTEXT COLORS: ${colors.text.join(', ')}`);
    }

    // Background colors
    if (colors.backgrounds && colors.backgrounds.length > 0) {
      lines.push(`\nBACKGROUND COLORS: ${colors.backgrounds.join(', ')}`);
    }

    // All colors by visual weight (for additional context)
    if (colors.all && colors.all.length > 0) {
      lines.push(`\nALL COLORS BY VISUAL PROMINENCE (top ${Math.min(10, colors.all.length)}):`);
      colors.all.slice(0, 10).forEach((c, i) => {
        lines.push(`  ${i + 1}. ${c.hex} - ${c.usage} (weight: ${c.weight})`);
      });
    }

    return lines.join('\n');
  }

  // Fallback for old structure (array)
  if (Array.isArray(colors)) {
    return `COLORS (${colors.length}):\n${JSON.stringify(colors)}`;
  }

  return 'COLORS: Invalid structure';
}

/**
 * Count total colors in the data
 */
function countColors(colors) {
  if (!colors) return 0;
  if (colors.all) return colors.all.length;
  if (Array.isArray(colors)) return colors.length;
  return 0;
}
