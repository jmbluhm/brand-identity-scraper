/**
 * Centralized error handling for the server
 */

export function handleError(error, res) {
  console.error('Error details:', error);

  let statusCode = 500;
  let message = 'Internal server error';
  let details = null;

  // Puppeteer-specific errors
  if (error.message?.includes('timeout')) {
    statusCode = 408;
    message = 'Request timeout - the website took too long to respond';
    details = 'Try again or check if the website is accessible';
  } else if (error.message?.includes('net::ERR')) {
    statusCode = 502;
    message = 'Unable to connect to the website';
    details = 'The website may be down or blocking automated access';
  } else if (error.message?.includes('Invalid URL')) {
    statusCode = 400;
    message = 'Invalid URL format';
    details = 'Please provide a valid HTTP or HTTPS URL';
  }

  // OpenAI-specific errors
  else if (error.message?.includes('API key')) {
    statusCode = 500;
    message = 'OpenAI API configuration error';
    details = process.env.NODE_ENV === 'development'
      ? 'Check OPENAI_API_KEY in .env file'
      : null;
  } else if (error.message?.includes('rate limit')) {
    statusCode = 429;
    message = 'Rate limit exceeded';
    details = 'Too many requests. Please try again later.';
  } else if (error.message?.includes('tokens')) {
    statusCode = 413;
    message = 'Content too large';
    details = 'The website content exceeded the analysis limit';
  }

  // Scraping errors
  else if (error.message?.includes('no data extracted')) {
    statusCode = 422;
    message = 'Unable to extract data from website';
    details = 'The website structure may be incompatible or requires authentication';
  }

  // Generic errors
  else if (error.message) {
    message = error.message;
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    details: details,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
}

export class ScrapingError extends Error {
  constructor(message, url) {
    super(message);
    this.name = 'ScrapingError';
    this.url = url;
  }
}

export class AnalysisError extends Error {
  constructor(message, originalError) {
    super(message);
    this.name = 'AnalysisError';
    this.originalError = originalError;
  }
}
