/**
 * URL validation and normalization utilities
 */

export function validateUrl(urlString) {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeUrl(urlString) {
  try {
    const url = new URL(urlString);

    // Force HTTPS
    if (url.protocol === 'http:') {
      url.protocol = 'https:';
    }

    // Remove trailing slash
    url.pathname = url.pathname.replace(/\/$/, '');

    // Remove hash and search params for normalization
    url.hash = '';
    url.search = '';

    return url.toString();
  } catch {
    throw new Error('Invalid URL format');
  }
}

export function getDomain(urlString) {
  try {
    const url = new URL(urlString);
    return url.hostname;
  } catch {
    return null;
  }
}

export function isInternalLink(baseUrl, linkUrl) {
  try {
    const base = new URL(baseUrl);
    const link = new URL(linkUrl, baseUrl);
    return base.hostname === link.hostname;
  } catch {
    return false;
  }
}

export function shouldSkipUrl(url) {
  const skipPatterns = [
    /\.(pdf|zip|jpg|jpeg|png|gif|svg|mp4|mp3|doc|docx|xls|xlsx)$/i,
    /\/(login|signin|signup|register|auth|logout)/i,
    /#/,
    /javascript:/i,
    /mailto:/i,
    /tel:/i
  ];

  return skipPatterns.some(pattern => pattern.test(url));
}
