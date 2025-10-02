import { supabase } from '@/lib/supabase'
import { 
  ChatMessage, 
  ChatSession, 
  CreateChatMessageData, 
  ChatAPIResponse,
  InitialSummaryResponse
} from '@/types/chat'

/**
 * Send a chat message and get AI response
 */
export async function sendChatMessage(
  recordId: string, 
  message: string, 
  context: string,
  chatHistory: ChatMessage[] = []
): Promise<ChatAPIResponse> {
  try {
    // Format messages for API
    const messages = [
      // Add chat history
      ...chatHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user' as const,
        content: message
      }
    ]

    // Call our API route
    const response = await fetch('/api/chat/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        recordContext: context
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Failed to get AI response')
    }

    const data = await response.json()
    return data as ChatAPIResponse

  } catch (error) {
    console.error('Error in sendChatMessage:', error)
    throw new Error('Failed to get AI response')
  }
}

/**
 * Get chat history for a record
 */
export async function getChatHistory(recordId: string): Promise<ChatMessage[]> {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('record_id', recordId)
      .order('timestamp', { ascending: true })

    if (error) {
      console.error('Error fetching chat history:', error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error('Error in getChatHistory:', error)
    throw new Error('Failed to fetch chat history')
  }
}

/**
 * Save a chat message to database
 */
export async function saveChatMessage(messageData: CreateChatMessageData & {
  model_used?: string
  token_usage?: number
  response_time?: number
  status?: 'sending' | 'sent' | 'received' | 'error'
  error_message?: string
}): Promise<ChatMessage> {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert([{
        ...messageData,
        timestamp: new Date().toISOString(),
        status: messageData.status || 'sent'
      }])
      .select()
      .single()

    if (error) {
      console.error('Error saving chat message:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in saveChatMessage:', error)
    throw new Error('Failed to save chat message')
  }
}

/**
 * Clear chat history for a record
 */
export async function clearChatHistory(recordId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('record_id', recordId)

    if (error) {
      console.error('Error clearing chat history:', error)
      throw error
    }

    // Also clear or deactivate chat session
    await supabase
      .from('chat_sessions')
      .update({ is_active: false, last_activity: new Date().toISOString() })
      .eq('record_id', recordId)

  } catch (error) {
    console.error('Error in clearChatHistory:', error)
    throw new Error('Failed to clear chat history')
  }
}

/**
 * Create or get active chat session
 */
export async function createChatSession(recordId: string): Promise<ChatSession> {
  try {
    // Check if active session exists
    const { data: existingSession } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('record_id', recordId)
      .eq('is_active', true)
      .single()

    if (existingSession) {
      return existingSession
    }

    // Create new session
    const { data, error } = await supabase
      .from('chat_sessions')
      .insert([{
        record_id: recordId,
        started_at: new Date().toISOString(),
        last_activity: new Date().toISOString(),
        message_count: 0,
        total_tokens_used: 0,
        is_active: true
      }])
      .select()
      .single()

    if (error) {
      console.error('Error creating chat session:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in createChatSession:', error)
    throw new Error('Failed to create chat session')
  }
}

/**
 * Generate initial summary and suggested questions
 */
export async function generateInitialSummaryAndQuestions(
  transcript: string,
  recordId: string
): Promise<InitialSummaryResponse> {
  try {
    // Call our API route
    const response = await fetch('/api/chat/summary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        transcript,
        recordId
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Failed to generate summary and questions')
    }

    const data = await response.json()
    return data as InitialSummaryResponse

  } catch (error) {
    console.error('Error generating summary and questions:', error)
    throw new Error('Failed to generate summary and questions')
  }
}

/**
 * Process suggested question selection
 */
export async function processSuggestedQuestion(
  recordId: string,
  selectedQuestion: string,
  context: string,
  chatHistory: ChatMessage[] = []
): Promise<ChatAPIResponse> {
  // Use the same sendChatMessage function but mark it as suggested question
  return sendChatMessage(recordId, selectedQuestion, context, chatHistory)
}

/**
 * Update chat session activity
 */
export async function updateChatSessionActivity(
  recordId: string,
  messageCount: number,
  tokensUsed: number
): Promise<void> {
  try {
    const { error } = await supabase
      .from('chat_sessions')
      .update({
        last_activity: new Date().toISOString(),
        message_count: messageCount,
        total_tokens_used: tokensUsed
      })
      .eq('record_id', recordId)
      .eq('is_active', true)

    if (error) {
      console.error('Error updating chat session:', error)
    }
  } catch (error) {
    console.error('Error in updateChatSessionActivity:', error)
  }
}


/**
 * Validate chat input
 */
export function validateChatInput(input: string): { isValid: boolean; error?: string } {
  if (!input || input.trim().length === 0) {
    return { isValid: false, error: 'กรุณาพิมพ์ข้อความ' }
  }

  if (input.length > 1000) {
    return { isValid: false, error: 'ข้อความยาวเกิน 1000 ตัวอักษร' }
  }

  // Basic content filtering (can be enhanced)
  const inappropriateWords = ['ด่า', 'แย่', 'เลว'] // Example - should be more comprehensive
  const hasInappropriate = inappropriateWords.some(word => 
    input.toLowerCase().includes(word.toLowerCase())
  )

  if (hasInappropriate) {
    return { isValid: false, error: 'กรุณาใช้ภาษาที่เหมาะสม' }
  }

  return { isValid: true }
}

/**
 * Estimate token usage for prompt
 */
export function estimateTokenUsage(prompt: string, history: ChatMessage[] = []): number {
  // Rough estimation: ~4 characters per token for Thai text
  const promptTokens = Math.ceil(prompt.length / 4)
  const historyTokens = history.reduce((sum, msg) => sum + Math.ceil(msg.content.length / 4), 0)
  return promptTokens + historyTokens
}