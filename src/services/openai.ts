// OpenAI service utility functions
// Direct OpenAI API calls are now handled via API routes for security

/**
 * Estimate token usage for text (Thai-optimized)
 */
export function estimateTokenUsage(text: string): number {
  // For Thai text, approximate 3-4 characters per token
  // For mixed Thai-English, use average of 3.5
  return Math.ceil(text.length / 3.5)
}

/**
 * Check if token usage exceeds limits
 */
export function checkTokenLimits(
  currentTokens: number,
  estimatedNewTokens: number,
  maxTokens: number = 120000
): {
  isWithinLimit: boolean
  totalEstimated: number
  exceedsBy?: number
} {
  const totalEstimated = currentTokens + estimatedNewTokens

  return {
    isWithinLimit: totalEstimated <= maxTokens,
    totalEstimated,
    exceedsBy: totalEstimated > maxTokens ? totalEstimated - maxTokens : undefined
  }
}

/**
 * Format chat history for context
 */
export function formatChatHistory(chatHistory: { role: string; content: string }[]): string {
  if (chatHistory.length === 0) {
    return '(ยังไม่มีการสนทนาก่อนหน้านี้)'
  }

  return chatHistory
    .slice(-10) // Keep last 10 messages for context
    .map(msg => `${msg.role === 'user' ? 'ผู้ใช้' : 'AI'}: ${msg.content}`)
    .join('\n')
}

/**
 * Handle OpenAI API errors
 */
export function handleOpenAIError(error: unknown): string {
  if (error && typeof error === 'object' && 'error' in error) {
    const apiError = error as { error: { type?: string; message?: string } }
    if (apiError.error?.type) {
      switch (apiError.error.type) {
      case 'invalid_api_key':
        return 'การตั้งค่า API Key ไม่ถูกต้อง'
      case 'insufficient_quota':
        return 'โควตา API หมดแล้ว กรุณาลองใหม่ภายหลัง'
      case 'rate_limit_exceeded':
        return 'ส่งคำขอเร็วเกินไป กรุณารอสักครู่'
      case 'model_not_found':
        return 'ไม่พบโมเดล AI ที่ต้องการ'
        default:
          return `เกิดข้อผิดพลาดจาก API: ${apiError.error.type}`
      }
    }
  }

  if (error && typeof error === 'object' && 'message' in error) {
    const messageError = error as { message: string }
    return `เกิดข้อผิดพลาด: ${messageError.message}`
  }

  return 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ'
}

/**
 * Call Whisper API for speech-to-text transcription
 * This function makes server-side API call for security
 */
export async function transcribeWithWhisper(audioFile: File): Promise<{
  text: string
  confidence?: number
  language?: string
  duration?: number
}> {
  // Input validation
  if (!audioFile || audioFile.size === 0) {
    throw new Error('Invalid audio file provided')
  }

  try {
    const formData = new FormData()
    formData.append('audio', audioFile)
    formData.append('model', 'whisper-1') // Could use CHAT_VOICE_CONFIG.WHISPER_MODEL if imported
    formData.append('language', 'th') // Could use CHAT_VOICE_CONFIG.WHISPER_LANGUAGE
    formData.append('response_format', 'verbose_json')
    formData.append('temperature', '0')

    const response = await fetch('/api/speech/transcribe', {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `HTTP ${response.status}`)
    }

    const result = await response.json()
    
    return {
      text: result.text || '',
      confidence: result.confidence || 0.7, // Default confidence when not provided by API
      language: result.language,
      duration: result.duration,
    }
  } catch (error: unknown) {
    console.error('Whisper transcription failed:', error)
    throw new Error(handleOpenAIError(error))
  }
}