/**
 * OpenAI client configuration
 */

import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Get directory name in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root (two levels up from config/)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

if (!process.env.OPENAI_API_KEY) {
  console.error('ERROR: OPENAI_API_KEY is not set in environment variables');
  process.exit(1);
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const MODEL_CONFIG = {
  model: process.env.OPENAI_MODEL || 'gpt-5.2-2025-12-11',
  temperature: parseFloat(process.env.OPENAI_TEMPERATURE) || 1,
  max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 32768,
};

console.log(`OpenAI configured with model: ${MODEL_CONFIG.model}`);
