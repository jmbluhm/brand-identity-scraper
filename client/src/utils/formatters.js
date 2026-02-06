/**
 * Format Registry and Download Utilities
 * Centralized format definitions and generation for multi-format output pipeline
 */

/**
 * Available export formats with metadata
 */
export const AVAILABLE_FORMATS = {
  markdown: {
    id: 'markdown',
    label: 'Markdown',
    icon: '📝',
    extension: '.md',
    mimeType: 'text/markdown',
    description: 'Human-readable brand guidelines'
  },
  json: {
    id: 'json',
    label: 'JSON',
    icon: '{ }',
    extension: '.json',
    mimeType: 'application/json',
    description: 'Structured data for developers'
  }
};

/**
 * Triggers a file download in the browser
 * @param {Blob} blob - The blob to download
 * @param {string} filename - The filename with extension
 */
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads a Markdown file
 * @param {string} markdown - Pre-generated markdown content
 * @param {string} filename - Base filename (without extension)
 */
export function generateMarkdownDownload(markdown, filename) {
  const blob = new Blob([markdown], { type: AVAILABLE_FORMATS.markdown.mimeType });
  triggerDownload(blob, `${filename}${AVAILABLE_FORMATS.markdown.extension}`);
}

/**
 * Generates and downloads an enhanced JSON file with metadata wrapper
 * @param {Object} brandIdentity - The brand identity data object
 * @param {Object} result - The full result object with metadata
 * @param {string} filename - Base filename (without extension)
 */
export function generateJSONDownload(brandIdentity, result, filename) {
  // Create enhanced JSON structure with metadata wrapper
  const enhancedJSON = {
    version: '1.0',
    format: 'brand-identity-json',
    exportedAt: new Date().toISOString(),
    description: 'AI-extracted brand identity guidelines and design system',
    data: brandIdentity,
    metadata: {
      generatedFrom: brandIdentity.domain,
      processingTime: result.processingTime,
      confidenceScore: brandIdentity.confidenceScore.overall,
      pagesAnalyzed: brandIdentity.metadata.pagesAnalyzed,
      totalWordsAnalyzed: brandIdentity.metadata.totalWordsAnalyzed,
      uniqueColorsExtracted: brandIdentity.metadata.uniqueColorsExtracted,
      fontsDetected: brandIdentity.metadata.fontsDetected,
      extractionQuality: brandIdentity.metadata.extractionQuality,
      fromCache: result.fromCache || false,
      apiUsage: result.usage
    }
  };

  // Pretty-print with 2-space indentation for readability
  const jsonString = JSON.stringify(enhancedJSON, null, 2);
  const blob = new Blob([jsonString], { type: AVAILABLE_FORMATS.json.mimeType });
  triggerDownload(blob, `${filename}${AVAILABLE_FORMATS.json.extension}`);
}

/**
 * Unified download function that handles any format
 * @param {string} formatId - The format ID from AVAILABLE_FORMATS
 * @param {Object} brandIdentity - The brand identity data object
 * @param {Object} result - The full result object with markdown and metadata
 * @param {string} filename - Base filename (without extension)
 */
export function downloadFile(formatId, brandIdentity, result, filename) {
  switch (formatId) {
    case 'markdown':
      generateMarkdownDownload(result.markdown, filename);
      break;
    case 'json':
      generateJSONDownload(brandIdentity, result, filename);
      break;
    default:
      console.error(`Unknown format: ${formatId}`);
  }
}
