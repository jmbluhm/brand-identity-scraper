/**
 * Ensures brandIdentity has all required fields with safe defaults
 */
function normalizeBrandIdentity(brandIdentity) {
  return {
    brandName: brandIdentity?.brandName || 'Unknown Brand',
    domain: brandIdentity?.domain || 'N/A',
    confidenceScore: {
      overall: brandIdentity?.confidenceScore?.overall || 0,
      colorPalette: brandIdentity?.confidenceScore?.colorPalette || 0,
      typography: brandIdentity?.confidenceScore?.typography || 0,
      brandVoice: brandIdentity?.confidenceScore?.brandVoice || 0,
      reasoning: brandIdentity?.confidenceScore?.reasoning || 'N/A'
    },
    colorPalette: {
      primary: {
        hex: brandIdentity?.colorPalette?.primary?.hex || '#000000',
        rgb: brandIdentity?.colorPalette?.primary?.rgb || 'rgb(0,0,0)',
        usage: brandIdentity?.colorPalette?.primary?.usage || 'N/A',
        confidence: brandIdentity?.colorPalette?.primary?.confidence || 'N/A',
        reasoning: brandIdentity?.colorPalette?.primary?.reasoning || 'N/A',
        colors: brandIdentity?.colorPalette?.primary?.colors || []
      },
      secondary: brandIdentity?.colorPalette?.secondary || [],
      accent: brandIdentity?.colorPalette?.accent || [],
      text: {
        heading: brandIdentity?.colorPalette?.text?.heading || { hex: '#000000', usage: 'N/A' },
        body: brandIdentity?.colorPalette?.text?.body || { hex: '#000000', usage: 'N/A' },
        muted: brandIdentity?.colorPalette?.text?.muted || { hex: '#666666', usage: 'N/A' },
        link: {
          default: brandIdentity?.colorPalette?.text?.link?.default || { hex: '#0000FF', usage: 'N/A' },
          hover: brandIdentity?.colorPalette?.text?.link?.hover || { hex: '#0000CC', usage: 'N/A' }
        }
      },
      backgrounds: brandIdentity?.colorPalette?.backgrounds || {},
      semantic: brandIdentity?.colorPalette?.semantic || {},
      colorTheory: {
        scheme: brandIdentity?.colorPalette?.colorTheory?.scheme || 'N/A',
        temperature: brandIdentity?.colorPalette?.colorTheory?.temperature || 'N/A',
        saturation: brandIdentity?.colorPalette?.colorTheory?.saturation || 'N/A',
        accessibility: {
          textContrast: brandIdentity?.colorPalette?.colorTheory?.accessibility?.textContrast || 'N/A',
          issues: brandIdentity?.colorPalette?.colorTheory?.accessibility?.issues || []
        }
      },
      usageGuidelines: {
        dos: brandIdentity?.colorPalette?.usageGuidelines?.dos || [],
        donts: brandIdentity?.colorPalette?.usageGuidelines?.donts || []
      }
    },
    typography: {
      fontFamilies: brandIdentity?.typography?.fontFamilies || {},
      scale: brandIdentity?.typography?.scale || {},
      hierarchy: brandIdentity?.typography?.hierarchy || {},
      usageGuidelines: {
        dos: brandIdentity?.typography?.usageGuidelines?.dos || [],
        donts: brandIdentity?.typography?.usageGuidelines?.donts || [],
        pairing: brandIdentity?.typography?.usageGuidelines?.pairing || 'N/A'
      }
    },
    brandVoice: {
      summary: brandIdentity?.brandVoice?.summary || 'N/A',
      tone: {
        primary: brandIdentity?.brandVoice?.tone?.primary || 'N/A',
        secondary: brandIdentity?.brandVoice?.tone?.secondary || 'N/A',
        consistency: brandIdentity?.brandVoice?.tone?.consistency || 'N/A'
      },
      characteristics: brandIdentity?.brandVoice?.characteristics || [],
      formality: {
        level: brandIdentity?.brandVoice?.formality?.level || 'N/A',
        scale: brandIdentity?.brandVoice?.formality?.scale || 'N/A',
        reasoning: brandIdentity?.brandVoice?.formality?.reasoning || '',
        examples: {
          formal: brandIdentity?.brandVoice?.formality?.examples?.formal || [],
          casual: brandIdentity?.brandVoice?.formality?.examples?.casual || []
        }
      },
      messagingThemes: brandIdentity?.brandVoice?.messagingThemes || []
    },
    voiceExamples: {
      exemplary: brandIdentity?.voiceExamples?.exemplary || [],
      transformations: brandIdentity?.voiceExamples?.transformations || []
    },
    writingGuidelines: brandIdentity?.writingGuidelines || {},
    visualDesignPrinciples: brandIdentity?.visualDesignPrinciples || {},
    technicalPatterns: brandIdentity?.technicalPatterns || {},
    messagingThemes: brandIdentity?.messagingThemes || [],
    recommendations: brandIdentity?.recommendations || {},
    metadata: brandIdentity?.metadata || {}
  };
}

/**
 * Converts structured JSON brand identity to comprehensive markdown
 */
export function generateMarkdown(rawBrandIdentity) {
  // Normalize the brand identity to ensure all expected fields exist
  const brandIdentity = normalizeBrandIdentity(rawBrandIdentity);

  const { brandName, domain, confidenceScore } = brandIdentity;

  let markdown = `# Brand Identity: ${brandName}

**Domain:** ${domain}
**Generated:** ${new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })}
**Overall Confidence:** ${confidenceScore.overall}/10

${confidenceScore.reasoning}

---

## Table of Contents

1. [Color Palette](#color-palette)
2. [Typography](#typography)
3. [Brand Voice](#brand-voice)
4. [Writing Guidelines](#writing-guidelines)
5. [Visual Design Principles](#visual-design-principles)
6. [Technical Patterns](#technical-patterns)
7. [Messaging Themes](#messaging-themes)
8. [Recommendations](#recommendations)
9. [Metadata](#metadata)

---

## Color Palette

**Confidence:** ${confidenceScore.colorPalette}/10

### Primary Color

- **Hex:** ${brandIdentity.colorPalette.primary.hex}
- **RGB:** ${brandIdentity.colorPalette.primary.rgb}
- **Usage:** ${brandIdentity.colorPalette.primary.usage}
- **Confidence:** ${brandIdentity.colorPalette.primary.confidence}

*${brandIdentity.colorPalette.primary.reasoning}*

### Secondary Colors

${formatColorList(brandIdentity.colorPalette.secondary)}

### Accent Colors

${formatColorList(brandIdentity.colorPalette.accent)}

### Text Colors

| Purpose | Hex | Usage |
|---------|-----|-------|
| Headings | ${brandIdentity.colorPalette.text.heading.hex} | ${brandIdentity.colorPalette.text.heading.usage} |
| Body | ${brandIdentity.colorPalette.text.body.hex} | ${brandIdentity.colorPalette.text.body.usage} |
| Muted | ${brandIdentity.colorPalette.text.muted.hex} | ${brandIdentity.colorPalette.text.muted.usage} |
| Link (default) | ${brandIdentity.colorPalette.text.link.default.hex} | Interactive text |
| Link (hover) | ${brandIdentity.colorPalette.text.link.hover.hex} | Hover state |

### Backgrounds

${Object.entries(brandIdentity.colorPalette.backgrounds).map(([type, color]) => `
- **${capitalize(type)}:** ${color.hex}
  - Usage: ${color.usage}
`).join('\n')}

### Semantic Colors

${Object.entries(brandIdentity.colorPalette.semantic).map(([type, color]) => `
- **${capitalize(type)}:** ${color.hex}
  - Usage: ${color.usage}
`).join('\n')}

### Color Theory

- **Scheme:** ${brandIdentity.colorPalette.colorTheory.scheme}
- **Temperature:** ${brandIdentity.colorPalette.colorTheory.temperature}
- **Saturation:** ${brandIdentity.colorPalette.colorTheory.saturation}

**Accessibility:**
- Text Contrast: ${brandIdentity.colorPalette.colorTheory.accessibility.textContrast}
${brandIdentity.colorPalette.colorTheory.accessibility.issues?.length > 0
      ? `- Issues:\n${brandIdentity.colorPalette.colorTheory.accessibility.issues.map(i => `  - ${i}`).join('\n')}`
      : ''}

### Usage Guidelines

**Do:**
${formatList(brandIdentity.colorPalette.usageGuidelines.dos)}

**Don't:**
${formatList(brandIdentity.colorPalette.usageGuidelines.donts)}

---

## Typography

**Confidence:** ${confidenceScore.typography}/10

### Font Families

${formatFontFamilies(brandIdentity.typography.fontFamilies)}

### Type Scale

${formatTypeScale(brandIdentity.typography.scale)}

### Hierarchy

- **System:** ${brandIdentity.typography.hierarchy.system}
- **Ratio:** ${brandIdentity.typography.hierarchy.ratio}

${brandIdentity.typography.hierarchy.reasoning}

### Typography Guidelines

**Do:**
${formatList(brandIdentity.typography.usageGuidelines.dos)}

**Don't:**
${formatList(brandIdentity.typography.usageGuidelines.donts)}

**Font Pairing:** ${brandIdentity.typography.usageGuidelines.pairing}

---

## Brand Voice

**Confidence:** ${confidenceScore.brandVoice}/10

${brandIdentity.brandVoice.summary}

### Tone

- **Primary:** ${brandIdentity.brandVoice.tone.primary}
- **Secondary:** ${brandIdentity.brandVoice.tone.secondary}
- **Consistency:** ${brandIdentity.brandVoice.tone.consistency}

### Characteristics

${brandIdentity.brandVoice.characteristics.length > 0
  ? brandIdentity.brandVoice.characteristics.map(char => `
**${char.trait}**
- Evidence: ${char.evidence?.map(e => `"${e}"`).join(', ') || 'N/A'}
- Manifestation: ${char.manifestation}
`).join('\n')
  : '*No characteristics identified*'}

### Formality

**Level:** ${brandIdentity.brandVoice.formality.level}/5 (${brandIdentity.brandVoice.formality.scale})

${brandIdentity.brandVoice.formality.reasoning}

**Examples:**
- Formal: ${brandIdentity.brandVoice.formality.examples.formal.length > 0 ? brandIdentity.brandVoice.formality.examples.formal.map(e => `"${e}"`).join(', ') : 'None provided'}
- Casual: ${brandIdentity.brandVoice.formality.examples.casual.length > 0 ? brandIdentity.brandVoice.formality.examples.casual.map(e => `"${e}"`).join(', ') : 'None provided'}

${formatBrandVoiceDetails(brandIdentity.brandVoice)}

### Voice Examples

${brandIdentity.voiceExamples.exemplary.length > 0
  ? brandIdentity.voiceExamples.exemplary.map((ex, i) => `
#### Example ${i + 1}

> ${ex.text}

**Source:** ${ex.page}
**Why it works:** ${ex.why}
`).join('\n')
  : '*No voice examples available*'}

### Transformations

${brandIdentity.voiceExamples.transformations.length > 0
  ? brandIdentity.voiceExamples.transformations.map((t, i) => `
#### Transformation ${i + 1}

**Off-brand:**
> ${t.offBrand}

**On-brand:**
> ${t.onBrand}

**What changed:** ${t.explanation}
`).join('\n')
  : '*No transformations available*'}

---

## Writing Guidelines

### Do:

${formatList(brandIdentity.writingGuidelines.dos)}

### Don't:

${formatList(brandIdentity.writingGuidelines.donts)}

### Templates

${formatTemplates(brandIdentity.writingGuidelines.templates)}

---

## Visual Design Principles

${formatVisualDesign(brandIdentity.visualDesignPrinciples)}

---

## Technical Patterns

**Confidence:** ${confidenceScore.technicalPatterns}/10

${formatTechnicalPatterns(brandIdentity.technicalPatterns)}

---

## Messaging Themes

${formatMessagingThemes(brandIdentity.messagingThemes)}

---

## Recommendations

### Strengths to Leverage

${formatList(brandIdentity.recommendations.strengthsToLeverage)}

### Opportunities

${formatList(brandIdentity.recommendations.opportunities)}

### Content Creation Guidance

**Safe Bets:**
${brandIdentity.recommendations.contentCreation.safeBets}

**Watch Outs:**
${brandIdentity.recommendations.contentCreation.watchOuts}

**When In Doubt:**
${brandIdentity.recommendations.contentCreation.whenInDoubt}

---

## Metadata

- **Pages Analyzed:** ${brandIdentity.metadata.pagesAnalyzed}
- **Total Words Analyzed:** ${brandIdentity.metadata.totalWordsAnalyzed?.toLocaleString() || 'N/A'}
- **Unique Colors Extracted:** ${brandIdentity.metadata.uniqueColorsExtracted}
- **Fonts Detected:** ${brandIdentity.metadata.fontsDetected}
- **Extraction Quality:** ${brandIdentity.metadata.extractionQuality}

${brandIdentity.metadata.limitations?.length > 0 ? `
### Limitations

${formatList(brandIdentity.metadata.limitations)}
` : ''}

---

*This brand identity was generated by analyzing ${brandIdentity.metadata.pagesAnalyzed} pages from ${domain}. Use these guidelines as a foundation for creating on-brand content. When in doubt, refer to the confidence scores and actual examples from the site.*
`;

  return markdown;
}

// Helper functions

function formatColorList(colors) {
  if (!colors || colors.length === 0) return 'None detected\n';

  return colors.map(color => `
- **${color.hex}** (${color.rgb})
  - Usage: ${color.usage}
  - Confidence: ${color.confidence}
`).join('\n');
}

function formatList(items) {
  if (!items || items.length === 0) return '- None specified\n';
  return items.map(item => `- ${item}`).join('\n');
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatFontFamilies(families) {
  if (!families) return 'None detected\n';

  return Object.entries(families).map(([type, font]) => {
    if (!font || !font.family) return '';

    return `
**${capitalize(type)} Font**
- Family: ${font.family}
- Weights: ${font.weights?.join(', ') || 'N/A'}
- Source: ${font.source || 'Unknown'}
${font.url ? `- URL: ${font.url}` : ''}
- Usage: ${font.usage || 'N/A'}
- Characteristics: ${font.characteristics || 'N/A'}
`;
  }).join('\n');
}

function formatTypeScale(scale) {
  if (!scale) return 'No scale detected\n';

  return Object.entries(scale).map(([level, props]) => {
    if (!props) return '';

    return `
**${level.toUpperCase()}**
- Desktop: ${props.desktop?.px || 'N/A'} (${props.desktop?.rem || 'N/A'}, ${props.desktop?.tailwind || 'N/A'})
- Mobile: ${props.mobile?.px || 'N/A'} (${props.mobile?.rem || 'N/A'}, ${props.mobile?.tailwind || 'N/A'})
- Line Height: ${props.lineHeight || 'N/A'}
- Font Weight: ${props.fontWeight || 'N/A'}
- Letter Spacing: ${props.letterSpacing || 'N/A'}
- Usage: ${props.usage || 'N/A'}
`;
  }).join('\n');
}

function formatBrandVoiceDetails(brandVoice) {
  // Safely extract nested properties with defaults
  const sentence = brandVoice?.sentence || {};
  const vocabulary = brandVoice?.vocabulary || {};
  const jargon = vocabulary.jargon || {};
  const punctuation = brandVoice?.punctuation || {};
  const perspective = brandVoice?.perspective || {};
  const voice = brandVoice?.voice || {};
  const contractions = voice.contractions || {};

  return `
### Sentence Structure

- **Average Length:** ${sentence.avgLength || 'N/A'}
- **Structure:** ${sentence.structure || 'N/A'}
- **Variation:** ${sentence.variation || 'N/A'}

### Vocabulary

- **Level:** ${vocabulary.level || 'N/A'}
- **Jargon Usage:** ${jargon.usage || 'N/A'}${jargon.type ? ` (${jargon.type})` : ''}
- **Complexity:** ${vocabulary.complexity || 'N/A'}
${jargon.examples?.length > 0 ? `- **Examples:** ${jargon.examples.join(', ')}` : ''}

### Punctuation

- **Exclamations:** ${punctuation.exclamations || 'N/A'}
- **Questions:** ${punctuation.questions || 'N/A'}
- **Dashes:** ${punctuation.dashes || 'N/A'}
- **Style:** ${punctuation.style || 'N/A'}

### Perspective

- **Person:** ${perspective.person || 'N/A'}
- **Consistency:** ${perspective.consistency || 'N/A'}
- **Inclusive Language:** ${perspective.inclusive || 'N/A'}

### Active vs Passive Voice

- **Balance:** ${voice.activeVsPassive || 'N/A'}
- **Contractions:** ${contractions.used ? `Used ${contractions.frequency || 'frequently'}` : 'Not used'}
`;
}

function formatTemplates(templates) {
  if (!templates) return 'No templates provided\n';

  return Object.entries(templates).map(([type, template]) => {
    return `
**${capitalize(type)}**
- Pattern: ${template.pattern}
${template.examples ? `- Examples: ${template.examples.map(e => `"${e}"`).join(', ')}` : ''}
${template.lengthGuidance ? `- Length Guidance: ${template.lengthGuidance}` : ''}
${template.structure ? `- Structure: ${template.structure}` : ''}
`;
  }).join('\n');
}

function formatVisualDesign(principles) {
  // Safely extract nested properties with defaults
  const aesthetic = principles?.aesthetic || {};
  const designLanguage = principles?.designLanguage || {};
  const spacing = designLanguage.spacing || {};
  const shapes = designLanguage.shapes || {};
  const borderRadius = shapes.borderRadius || {};
  const elevation = designLanguage.elevation || {};
  const animation = designLanguage.animation || {};
  const layoutPatterns = principles?.layoutPatterns || {};

  return `
### Aesthetic

- **Primary:** ${aesthetic.primary || 'N/A'}
- **Secondary:** ${aesthetic.secondary || 'N/A'}
- **Influences:** ${aesthetic.influences || 'N/A'}

${aesthetic.reasoning || ''}

### Design Language

**Spacing:**
- System: ${spacing.system || 'N/A'}
- Density: ${spacing.density || 'N/A'}
- Scale: ${spacing.scale?.join(', ') || 'N/A'}

**Shapes:**
- Border Radius: ${borderRadius.overall || borderRadius.primary || 'N/A'}
- Style: ${shapes.style || 'N/A'}

**Elevation:**
- Approach: ${elevation.approach || 'N/A'}

**Animation:**
- Presence: ${animation.presence || 'N/A'}
- Personality: ${animation.personality || 'N/A'}

### Layout Patterns

- **Grid:** ${layoutPatterns.grid || 'N/A'}
- **Containers:** ${layoutPatterns.containers || 'N/A'}
- **Max Width:** ${layoutPatterns.maxWidth || 'N/A'}
- **Whitespace:** ${layoutPatterns.whitespace || 'N/A'}
- **Symmetry:** ${layoutPatterns.symmetry || 'N/A'}
`;
}

function formatTechnicalPatterns(patterns) {
  // Safely extract nested properties with defaults
  const cssArchitecture = patterns?.cssArchitecture || {};
  const framework = patterns?.framework || {};
  const namingConventions = patterns?.namingConventions || {};
  const accessibility = patterns?.accessibility || {};
  const responsiveness = patterns?.responsiveness || {};

  return `
### CSS Architecture

- **Methodology:** ${cssArchitecture.methodology || 'N/A'}
- **Confidence:** ${cssArchitecture.confidence || 'N/A'}
${cssArchitecture.evidence?.length > 0 ? `- **Evidence:** ${cssArchitecture.evidence.join(', ')}` : ''}

### Framework

- **Detected:** ${framework.detected || 'None detected'}
- **Confidence:** ${framework.confidence || 'N/A'}
- **Customization:** ${framework.customization || 'N/A'}

### Naming Conventions

- **Pattern:** ${namingConventions.pattern || 'N/A'}
- **Consistency:** ${namingConventions.consistency || 'N/A'}
${namingConventions.examples?.length > 0 ? `- **Examples:** ${namingConventions.examples.join(', ')}` : ''}

### Accessibility

- **Level:** ${accessibility.level || 'N/A'}
- **Strengths:** ${accessibility.strengths?.join(', ') || 'None noted'}
- **Weaknesses:** ${accessibility.weaknesses?.join(', ') || 'None noted'}

### Responsiveness

- **Approach:** ${responsiveness.approach || 'N/A'}
- **Breakpoints:** ${responsiveness.breakpoints?.join(', ') || 'Unknown'}
`;
}

function formatMessagingThemes(themes) {
  return `
### Core Pillars

${themes.corePillars?.map(pillar => `
**${pillar.theme}**
- Frequency: ${pillar.frequency}
- Examples: ${pillar.examples?.join(', ') || 'N/A'}
- Positioning: ${pillar.positioning}
`).join('\n') || 'None identified'}

### Value Propositions

${formatList(themes.valuePropositions)}

### Audience Signals

- **Target Persona:** ${themes.audienceSignals.targetPersona}
- **Expertise Level:** ${themes.audienceSignals.expertise}

### Differentiation

- **Versus:** ${themes.differentiation.vs}
- **Unique Angle:** ${themes.differentiation.unique}
- **Emphasis:** ${themes.differentiation.emphasis}
`;
}
