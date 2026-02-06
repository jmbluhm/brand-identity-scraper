# Brand Identity Extractor

An AI-powered web application that extracts comprehensive brand identity from any website by analyzing multiple pages, visual design patterns, content samples, and technical implementation details.

## Features

- **Multi-Page Scraping**: Analyzes homepage + up to 4 additional pages
- **AI-Powered Analysis**: Uses OpenAI GPT-5.2 to generate detailed brand guidelines
- **Comprehensive Extraction**:
  - Color palettes with usage guidelines
  - Typography hierarchy and font analysis
  - Brand voice characteristics and examples
  - CSS patterns and technical implementation
  - Visual design principles
- **Markdown Export**: Download complete brand identity as a formatted markdown document
- **24-Hour Caching**: Instant results for previously analyzed sites

## Tech Stack

### Backend
- Node.js + Express
- Puppeteer (headless Chrome)
- OpenAI API (GPT-5.2)
- node-cache

### Frontend
- React 18
- Vite
- Tailwind CSS

## Prerequisites

- Node.js 18 or higher
- OpenAI API key
- 2GB+ RAM (for Puppeteer)

## Installation

1. Clone the repository:
```bash
cd identity-definition-mapper
```

2. Install dependencies:
```bash
npm run install:all
```

This will install dependencies for both the root workspace, server, and client.

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:
```bash
OPENAI_API_KEY=sk-your-actual-api-key-here
```

## Running the Application

### Development Mode (Recommended)

Run both server and client concurrently:
```bash
npm run dev
```

This will start:
- Server at http://localhost:3000
- Client at http://localhost:5173

### Run Separately

Terminal 1 (Server):
```bash
cd server
npm run dev
```

Terminal 2 (Client):
```bash
cd client
npm run dev
```

## Usage

1. Open http://localhost:5173 in your browser
2. Enter a website URL (e.g., `https://stripe.com`)
3. Click "Extract Brand Identity"
4. Wait 30-60 seconds for analysis
5. Review results in the tabbed interface
6. Download markdown file for offline reference

## Project Structure

```
identity-definition-mapper/
├── server/                      # Backend Express server
│   ├── config/                  # Configuration files
│   ├── services/               # Core services (scraper, analyzer, formatter)
│   ├── utils/                  # Helper utilities
│   ├── prompts/                # OpenAI prompt templates
│   └── index.js               # Server entry point
│
├── client/                     # Frontend React app
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── hooks/             # Custom hooks
│   │   ├── styles/            # CSS files
│   │   ├── App.jsx            # Main app component
│   │   └── main.jsx           # Entry point
│   └── index.html
│
├── .env                        # Environment variables (not committed)
├── .env.example               # Environment template
└── package.json               # Root workspace config
```

## Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `OPENAI_API_KEY` - Your OpenAI API key (required)
- `OPENAI_MODEL` - Model to use (default: gpt-5.2-2025-12-11)
- `MAX_PAGES_TO_SCRAPE` - Maximum pages to analyze (default: 5)
- `ENABLE_CACHE` - Enable 24-hour caching (default: true)

## API Endpoints

### POST /api/extract-brand
Extract brand identity from a URL.

**Request:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "success": true,
  "brandIdentity": { ... },
  "markdown": "...",
  "usage": {
    "totalTokens": 12500,
    "estimatedCost": "0.3750"
  },
  "processingTime": 45000,
  "fromCache": false
}
```

### GET /api/health
Health check endpoint.

### POST /api/cache/clear
Clear the cache (optional URL parameter).

### GET /api/cache/stats
Get cache statistics.

## Cost Estimates

Using GPT-5.2:
- Average cost per analysis: $0.20 - $1.00
- Tokens used: 10,000 - 40,000 (depending on website size)
- Cache hits: Free (instant)

## Troubleshooting

### Puppeteer Issues

If you encounter Puppeteer installation issues:
```bash
cd server
npm install puppeteer --force
```

### Port Already in Use

If port 3000 or 5173 is in use, update the PORT in `.env` or change Vite's port in `client/vite.config.js`.

### OpenAI Rate Limits

If you hit rate limits, the app will display an error. Wait a moment and try again, or upgrade your OpenAI account tier.

### Memory Issues

Puppeteer can be memory-intensive. If you experience crashes:
1. Reduce `MAX_PAGES_TO_SCRAPE` in `.env`
2. Increase Node.js memory: `NODE_OPTIONS=--max-old-space-size=4096 npm run dev`

## Limitations

- Only analyzes publicly accessible websites
- Cannot extract from sites requiring authentication
- Some JavaScript-heavy sites may not render completely
- Rate limited by OpenAI API quotas

## Development

### Adding New Analysis Features

1. Update `server/services/scraper.js` to extract new data
2. Update `server/prompts/brandAnalysis.js` to include new fields in schema
3. Update `server/services/formatter.js` to format new data in markdown
4. Create new React components in `client/src/components/` to display data

### Debugging

Server logs will show:
- Scraping progress
- OpenAI API calls and token usage
- Cache hits/misses
- Errors with stack traces

Enable verbose logging:
```bash
NODE_ENV=development npm run dev
```

## License

This project is for personal use only.

## Credits

Built with:
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Puppeteer](https://pptr.dev/)
- [OpenAI API](https://openai.com/)
- [Express](https://expressjs.com/)

---

For issues or questions, please open an issue in the repository.
