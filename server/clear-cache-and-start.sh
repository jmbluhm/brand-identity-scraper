#!/bin/bash

# Clear cache and start fresh with new color extraction

echo "🧹 Clearing cache to use new color extraction..."

# Clear cache via API (if server is running)
curl -X POST http://localhost:3000/api/cache/clear 2>/dev/null || echo "Server not running, cache will be clear on start"

echo ""
echo "✅ Cache cleared!"
echo ""
echo "🚀 Starting server with new color extraction..."
echo ""

# Start the server
npm start
