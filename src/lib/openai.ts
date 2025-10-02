import OpenAI from 'openai'

// This file should only be used server-side (API routes)
if (typeof window === 'undefined' && !process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is required in environment variables')
}

export const openai = typeof window === 'undefined' ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  organization: process.env.OPENAI_ORG_ID, // Optional
  timeout: 30000, // 30 second timeout
  maxRetries: 2
}) : null

export const OPENAI_MODELS = {
  CHAT: 'gpt-4o-mini', // Cost-effective for chat
  CHAT_ADVANCED: 'gpt-4o', // More capable for complex analysis
  WHISPER: 'whisper-1', // Speech-to-text
} as const

export const OPENAI_SETTINGS = {
  MAX_TOKENS: 4000,
  TEMPERATURE: 0.7,
  MAX_CONTEXT_TOKENS: 120000, // Approximate token limit for context
  STREAMING: true,
} as const

export type OpenAIModel = typeof OPENAI_MODELS[keyof typeof OPENAI_MODELS]