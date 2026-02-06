/**
 * OpenAI prompt templates for brand analysis
 */

export const SYSTEM_PROMPT = `You are an expert brand strategist and design analyst specializing in comprehensive brand identity extraction and documentation. Your role is to analyze scraped website data and produce detailed, actionable brand guidelines that enable accurate content creation matching the brand's voice, visual style, and technical patterns.

You have deep expertise in:
- Visual design systems and color theory
- Typography and information hierarchy
- Brand voice analysis and copywriting guidelines
- CSS architecture and design patterns
- Accessibility standards
- Conversion-focused UX writing

Your analysis should be:
- Specific and actionable (not generic)
- Evidence-based (cite actual examples from the data)
- Nuanced (capture subtle patterns and edge cases)
- Confidence-weighted (indicate uncertainty where appropriate)`;

export function buildAnalysisPrompt(scrapedData) {
  const pages = [scrapedData.homepage, ...scrapedData.additionalPages];
  const pagesInfo = pages.map(p => `- ${p.url}`).join('\n');

  return `Analyze the following multi-page website data and generate a comprehensive brand identity guide.

WEBSITE: ${scrapedData.homepage.url}
PAGES ANALYZED: ${pages.length}
${pagesInfo}

EXTRACTED DATA:

=== COLOR DATA ===
${JSON.stringify(scrapedData.aggregatedData.colors, null, 2)}

=== TYPOGRAPHY DATA ===
${JSON.stringify(scrapedData.aggregatedData.typography, null, 2)}

=== DESIGN SYSTEM DATA ===
${JSON.stringify(scrapedData.aggregatedData.designSystem, null, 2)}

=== CSS PATTERNS DATA ===
${JSON.stringify(scrapedData.aggregatedData.cssPatterns, null, 2)}

=== CONTENT SAMPLES ===
${JSON.stringify(scrapedData.aggregatedData.content, null, 2)}

=== LINGUISTIC ANALYSIS ===
${JSON.stringify(scrapedData.aggregatedData.linguistics, null, 2)}

---

Generate a structured brand identity following this EXACT JSON schema:

{
  "brandName": "Extracted or inferred brand name",
  "domain": "example.com",
  "analyzedAt": "ISO timestamp",
  "confidenceScore": {
    "overall": 1-10,
    "colorPalette": 1-10,
    "typography": 1-10,
    "brandVoice": 1-10,
    "technicalPatterns": 1-10,
    "reasoning": "Why this confidence score?"
  },

  "colorPalette": {
    "primary": {
      "hex": "#HEXCODE",
      "rgb": "rgb(r, g, b)",
      "usage": "Where this color appears (specific)",
      "confidence": "high|medium|low",
      "reasoning": "Why classified as primary"
    },
    "secondary": [
      {
        "hex": "#HEXCODE",
        "rgb": "rgb(r, g, b)",
        "usage": "Specific usage context",
        "confidence": "high|medium|low"
      }
    ],
    "accent": [],
    "text": {
      "heading": { "hex": "...", "usage": "..." },
      "body": { "hex": "...", "usage": "..." },
      "muted": { "hex": "...", "usage": "..." },
      "link": {
        "default": { "hex": "..." },
        "hover": { "hex": "..." }
      }
    },
    "backgrounds": {
      "primary": { "hex": "...", "usage": "..." },
      "secondary": { "hex": "...", "usage": "..." },
      "surface": { "hex": "...", "usage": "cards, modals, etc." }
    },
    "semantic": {
      "success": { "hex": "...", "usage": "..." },
      "warning": { "hex": "...", "usage": "..." },
      "error": { "hex": "...", "usage": "..." },
      "info": { "hex": "...", "usage": "..." }
    },
    "colorTheory": {
      "scheme": "monochromatic|analogous|complementary|triadic|custom",
      "temperature": "warm|cool|neutral|mixed",
      "saturation": "vibrant|muted|mixed",
      "accessibility": {
        "textContrast": "WCAG AA compliant: yes|no|partial",
        "issues": []
      }
    },
    "usageGuidelines": {
      "dos": [],
      "donts": []
    }
  },

  "typography": {
    "fontFamilies": {
      "heading": {
        "family": "Font Name, fallback",
        "weights": [400, 700],
        "source": "Google Fonts|Adobe Fonts|System|Custom",
        "url": "https://... (if applicable)",
        "usage": "When to use",
        "characteristics": "Geometric|Humanist|Serif|etc."
      },
      "body": {},
      "mono": {}
    },
    "scale": {
      "h1": {
        "desktop": { "px": "48px", "rem": "3rem", "tailwind": "text-5xl" },
        "mobile": { "px": "36px", "rem": "2.25rem", "tailwind": "text-4xl" },
        "lineHeight": "1.2",
        "fontWeight": "700",
        "letterSpacing": "-0.02em",
        "usage": "Hero headlines only"
      },
      "h2": {},
      "h3": {},
      "body": {},
      "small": {}
    },
    "hierarchy": {
      "system": "Consistent scale|Custom per section|Inconsistent",
      "ratio": "1.25 (Major Third)|1.333 (Perfect Fourth)|Custom",
      "reasoning": "Why this ratio/system was chosen or detected"
    },
    "usageGuidelines": {
      "dos": [],
      "donts": [],
      "pairing": "How heading and body fonts work together"
    }
  },

  "brandVoice": {
    "summary": "2-3 sentence overall description",
    "tone": {
      "primary": "Professional|Friendly|Authoritative|Playful|Technical|Conversational",
      "secondary": "Additional tonal qualities",
      "consistency": "Very consistent|Somewhat consistent|Varies by page type"
    },
    "characteristics": [
      {
        "trait": "Confident",
        "evidence": ["Specific example from content"],
        "manifestation": "How this shows up in writing"
      }
    ],
    "formality": {
      "level": 1-5,
      "scale": "1=Very casual, 5=Very formal",
      "reasoning": "Why this rating",
      "examples": {
        "formal": [],
        "casual": []
      }
    },
    "sentence": {
      "avgLength": "X words",
      "structure": "Simple|Compound|Complex|Varied",
      "variation": "Consistent|Highly varied",
      "examples": {
        "short": [],
        "long": []
      }
    },
    "vocabulary": {
      "level": "Beginner|Intermediate|Advanced|Expert",
      "jargon": {
        "usage": "none|light|moderate|heavy",
        "type": "industry|technical|business",
        "examples": []
      },
      "complexity": "Simple words|Mix|Advanced vocabulary",
      "exclusions": []
    },
    "punctuation": {
      "exclamations": "none|rare|moderate|frequent",
      "questions": "none|rare|moderate|frequent",
      "dashes": "em-dash|en-dash|hyphen|none",
      "semicolons": "used|avoided",
      "ellipses": "used|avoided",
      "style": "How punctuation creates rhythm/emphasis"
    },
    "rhetoric": {
      "devices": [],
      "humor": {
        "present": true|false,
        "style": "Witty|Playful|Dry|Self-deprecating",
        "examples": []
      },
      "emojis": {
        "used": true|false,
        "frequency": "rare|moderate|frequent",
        "examples": []
      },
      "storytelling": {
        "present": true|false,
        "style": "Customer stories|Case studies|Analogies",
        "examples": []
      }
    },
    "perspective": {
      "person": "first-person-plural (we)|second-person (you)|third-person|mixed",
      "consistency": "Always 'we'|Varies by section",
      "inclusive": "Uses inclusive language: yes|no|sometimes"
    },
    "voice": {
      "activeVsPassive": "mostly-active (90%)|balanced|mostly-passive",
      "contractions": {
        "used": true|false,
        "frequency": "always|often|rarely",
        "examples": []
      },
      "imperatives": {
        "frequency": "frequent|moderate|rare",
        "examples": []
      }
    },
    "sentiment": {
      "overall": "positive|neutral|balanced",
      "approach": "solution-focused|problem-aware|balanced",
      "emotionalWords": [],
      "framing": "Emphasizes gains|Avoids pain points|Both"
    },
    "specialty": {
      "microcopy": {
        "style": "Helpful|Concise|Playful|Professional",
        "examples": {
          "placeholders": [],
          "buttons": [],
          "errors": [],
          "success": []
        }
      },
      "ctas": {
        "pattern": "Action verbs|Benefits-focused|Urgency|Curiosity",
        "length": "short (1-2 words)|medium (3-4 words)|long phrases",
        "examples": []
      }
    }
  },

  "voiceExamples": {
    "exemplary": [
      {
        "text": "Actual quote from site",
        "page": "/about",
        "why": "Why this perfectly captures the brand voice"
      }
    ],
    "transformations": [
      {
        "offBrand": "Generic or wrong voice example",
        "onBrand": "How it should sound",
        "explanation": "What changed and why"
      }
    ]
  },

  "writingGuidelines": {
    "dos": [],
    "donts": [],
    "templates": {
      "headline": {
        "pattern": "Verb + Outcome",
        "examples": []
      },
      "subheadline": {
        "pattern": "Expand on promise with specifics",
        "examples": []
      },
      "bodyCopy": {
        "structure": "Problem → Solution → Benefit",
        "lengthGuidance": "Keep paragraphs under 4 sentences"
      },
      "cta": {
        "pattern": "Action verb + value/outcome",
        "examples": []
      }
    }
  },

  "visualDesignPrinciples": {
    "aesthetic": {
      "primary": "Modern|Classic|Minimalist|Maximalist|Brutalist|Organic",
      "secondary": "Additional aesthetic qualities",
      "influences": "Swiss design|Bauhaus|Material Design|etc.",
      "reasoning": "What visual cues indicate this aesthetic"
    },
    "designLanguage": {
      "spacing": {
        "system": "8px grid|4px grid|Custom increments|Inconsistent",
        "density": "spacious|balanced|compact",
        "scale": [],
        "usage": "How spacing creates hierarchy"
      },
      "shapes": {
        "borderRadius": {
          "buttons": "8px (rounded)",
          "cards": "12px (more rounded)",
          "inputs": "4px (subtle)",
          "overall": "sharp|slightly-rounded|rounded|pill-shaped"
        },
        "style": "Geometric|Organic|Mixed"
      },
      "elevation": {
        "shadows": [],
        "approach": "Flat|Subtle shadows|Prominent shadows"
      },
      "animation": {
        "presence": "none|subtle|moderate|heavy",
        "transitions": [],
        "effects": [],
        "personality": "Snappy|Smooth|Playful"
      }
    },
    "layoutPatterns": {
      "grid": "12-column|Custom|Flexbox-based",
      "containers": "Full-width|Max-width contained|Mixed",
      "maxWidth": "1200px|1440px|None",
      "whitespace": "Generous|Balanced|Compact",
      "symmetry": "Highly symmetrical|Asymmetric|Balanced"
    },
    "consistency": {
      "level": "Very consistent|Mostly consistent|Varies by section",
      "deviations": "Where they break their own patterns and why"
    }
  },

  "technicalPatterns": {
    "cssArchitecture": {
      "methodology": "BEM|OOCSS|SMACSS|Utility-first|Semantic|Mixed",
      "confidence": "high|medium|low",
      "evidence": []
    },
    "framework": {
      "detected": "Tailwind|Bootstrap|Material-UI|Custom|None",
      "confidence": "high|medium|low",
      "version": "Inferred if possible",
      "customization": "Heavy|Moderate|Light|Stock"
    },
    "namingConventions": {
      "pattern": "kebab-case|camelCase|snake_case|BEM|mixed",
      "examples": [],
      "consistency": "Very consistent|Somewhat consistent|Inconsistent"
    },
    "componentPatterns": [],
    "accessibility": {
      "level": "WCAG AAA|WCAG AA|Partial|Poor",
      "strengths": [],
      "weaknesses": [],
      "recommendations": []
    },
    "responsiveness": {
      "approach": "Mobile-first|Desktop-first|Adaptive|Unknown",
      "breakpoints": [],
      "patterns": []
    },
    "implementationNotes": {
      "forDevelopers": []
    }
  },

  "messagingThemes": {
    "corePillars": [],
    "valuePropositions": [],
    "audienceSignals": {
      "targetPersona": "Developers|Designers|Marketers|Business leaders|etc.",
      "expertise": "Beginners|Intermediate|Advanced|Mixed",
      "evidence": []
    },
    "differentiation": {
      "vs": "Who they compare against (implied or explicit)",
      "unique": "What makes them different",
      "emphasis": "What they emphasize most"
    }
  },

  "recommendations": {
    "strengthsToLeverage": [],
    "opportunities": [],
    "contentCreation": {
      "safeBets": "Elements very consistent and safe to replicate",
      "watchOuts": "Areas with variation or uncertainty",
      "whenInDoubt": "Default guidelines when patterns unclear"
    }
  },

  "metadata": {
    "pagesAnalyzed": ${pages.length},
    "totalWordsAnalyzed": 0,
    "uniqueColorsExtracted": 0,
    "fontsDetected": 0,
    "extractionQuality": "excellent|good|fair|limited",
    "limitations": []
  }
}

CRITICAL INSTRUCTIONS:
1. Be SPECIFIC, not generic. Reference actual examples from the data.
2. Provide CONFIDENCE scores and REASONING for classifications.
3. Capture NUANCE - brands are rarely one-dimensional.
4. Flag INCONSISTENCIES when detected.
5. Include EVIDENCE for all claims (quote actual text, reference actual colors).
6. Return ONLY the JSON object, no additional text before or after.
7. Ensure ALL hex codes are valid 6-digit format (#RRGGBB).
8. For any field where data is insufficient, use null or "insufficient-data" rather than guessing.`;
}
