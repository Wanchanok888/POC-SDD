import { openai } from '@/lib/openai'
import { CHAT_VOICE_CONFIG, CHAT_ERROR_MESSAGES, CHAT_CONFIG } from '@/constants/chat'
import { VOICE_RECORDING_ERROR_MESSAGES } from '@/constants/audio'

export interface TranscriptionResult {
  text: string
  confidence?: number
  language?: string
  duration?: number
  segments?: Array<{
    start: number
    end: number
    text: string
  }>
}

export interface TranscriptionOptions {
  model?: string
  language?: string
  temperature?: number
  response_format?: 'json' | 'text' | 'verbose_json'
  prompt?: string
}

import { retryWithTimeout } from '@/utils/apiUtils'
import { chunkAudioBlob, createAudioFile } from '@/utils/audioUtils'

/**
 * แปลงเสียงเป็นข้อความสำหรับ chat โดยใช้ OpenAI Whisper API
 * รองรับไฟล์ยาวโดยการแบ่งเป็นส่วนๆ
 */
export async function transcribeAudioForChat(
  audioBlob: Blob,
  options: TranscriptionOptions = {}
): Promise<TranscriptionResult> {
  try {
    // ตรวจสอบขนาดไฟล์
    if (audioBlob.size > CHAT_VOICE_CONFIG.WHISPER_MAX_FILE_SIZE) {
      throw new Error(
        `File too large. Maximum size is ${CHAT_VOICE_CONFIG.WHISPER_MAX_FILE_SIZE / 1024 / 1024}MB`
      )
    }

    // ตรวจสอบ OpenAI client
    if (!openai) {
      throw new Error(CHAT_ERROR_MESSAGES.API_KEY_MISSING)
    }

    // แบ่งไฟล์เป็นส่วนๆ สำหรับไฟล์ยาว
    const audioChunks = await chunkAudioBlob(audioBlob)
    
    // เตรียม options สำหรับ Whisper
    const transcriptionOptions = {
      model: options.model || CHAT_VOICE_CONFIG.WHISPER_MODEL,
      language: options.language || CHAT_VOICE_CONFIG.WHISPER_LANGUAGE,
      temperature: options.temperature || CHAT_VOICE_CONFIG.WHISPER_TEMPERATURE,
      response_format: options.response_format || 'verbose_json',
      prompt: options.prompt,
    }

    // ถ้ามีแค่ส่วนเดียว ทำแบบเดิม
    if (audioChunks.length === 1) {
      const audioFile = createAudioFile(audioChunks[0], 'audio.wav')

      const transcription = await retryWithTimeout(
        () => openai!.audio.transcriptions.create({
          file: audioFile,
          ...transcriptionOptions,
        }),
        {
          maxRetries: CHAT_CONFIG.RETRY_ATTEMPTS,
          timeoutMs: CHAT_CONFIG.REQUEST_TIMEOUT,
          retryDelay: CHAT_CONFIG.RETRY_DELAY
        }
      )

      // จัดการผลลัพธ์ตาม response_format
      if (options.response_format === 'text') {
        return {
          text: String(transcription),
        }
      }

      const result = transcription as {
        text: string
        language?: string
        duration?: number
        segments?: Array<{
          start: number
          end: number
          text: string
        }>
      }

      return {
        text: result.text || '',
        confidence: calculateConfidence(result),
        language: result.language,
        duration: result.duration,
        segments: result.segments?.map((segment: {
          start: number
          end: number
          text: string
        }) => ({
          start: segment.start,
          end: segment.end,
          text: segment.text,
        })),
      }
    }

    // สำหรับไฟล์ที่ถูกแบ่งเป็นหลายส่วน
    const chunkResults: TranscriptionResult[] = []
    let totalDuration = 0

    for (let i = 0; i < audioChunks.length; i++) {
      const audioFile = createAudioFile(audioChunks[i], `audio_chunk_${i}.wav`)

      const transcription = await retryWithTimeout(
        () => openai!.audio.transcriptions.create({
          file: audioFile,
          ...transcriptionOptions,
        }),
        {
          maxRetries: CHAT_CONFIG.RETRY_ATTEMPTS,
          timeoutMs: CHAT_CONFIG.REQUEST_TIMEOUT,
          retryDelay: CHAT_CONFIG.RETRY_DELAY
        }
      )

      if (options.response_format === 'text') {
        chunkResults.push({
          text: String(transcription),
        })
      } else {
        const result = transcription as {
          text: string
          language?: string
          duration?: number
          segments?: Array<{
            start: number
            end: number
            text: string
          }>
        }

        chunkResults.push({
          text: result.text || '',
          confidence: calculateConfidence(result),
          language: result.language,
          duration: result.duration || 0,
          segments: result.segments?.map((segment: {
            start: number
            end: number
            text: string
          }) => ({
            start: segment.start + totalDuration,
            end: segment.end + totalDuration,
            text: segment.text,
          })),
        })

        totalDuration += result.duration || 0
      }
    }

    // รวมผลลัพธ์จากทุกส่วน
    const combinedText = chunkResults.map(r => r.text).join(' ')
    const combinedSegments = chunkResults.flatMap(r => r.segments || [])
    const avgConfidence = chunkResults.reduce((sum, r) => sum + (r.confidence || 0), 0) / chunkResults.length

    return {
      text: combinedText,
      confidence: avgConfidence,
      language: chunkResults[0]?.language,
      duration: totalDuration,
      segments: combinedSegments,
    }
  } catch (error: unknown) {
    console.error('Speech-to-text transcription failed:', error)
    
    // จัดการ error แบบต่างๆ
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    if (errorMessage.includes('File too large')) {
      throw new Error(VOICE_RECORDING_ERROR_MESSAGES.FILE_CONVERSION_FAILED)
    }
    
    // Handle OpenAI API errors
    const apiError = error as { code?: string; message?: string }
    if (apiError?.code === 'invalid_api_key') {
      throw new Error(CHAT_ERROR_MESSAGES.API_KEY_MISSING)
    }
    
    if (apiError?.code === 'rate_limit_exceeded') {
      throw new Error(CHAT_ERROR_MESSAGES.RATE_LIMIT_EXCEEDED)
    }
    
    if (apiError?.code === 'invalid_request_error') {
      throw new Error(VOICE_RECORDING_ERROR_MESSAGES.FILE_CONVERSION_FAILED)
    }
    
    throw new Error(VOICE_RECORDING_ERROR_MESSAGES.PROCESSING_FAILED)
  }
}

/**
 * ตรวจสอบไฟล์เสียงก่อนส่งไป transcribe
 */
export function validateAudioInput(file: File | Blob): {
  isValid: boolean
  error?: string
} {
  try {
    // ตรวจสอบประเภทไฟล์
    const validTypes = [
      'audio/wav',
      'audio/wave', 
      'audio/x-wav',
      'audio/mpeg',
      'audio/mp3',
      'audio/mp4',
      'audio/webm',
      'audio/ogg',
    ]
    
    if (file.type && !validTypes.includes(file.type)) {
      return {
        isValid: false,
        error: VOICE_RECORDING_ERROR_MESSAGES.FILE_CONVERSION_FAILED,
      }
    }
    
    // ตรวจสอบขนาดไฟล์
    if (file.size > CHAT_VOICE_CONFIG.WHISPER_MAX_FILE_SIZE) {
      return {
        isValid: false,
        error: `ไฟล์มีขนาดใหญ่เกินไป (สูงสุด ${CHAT_VOICE_CONFIG.WHISPER_MAX_FILE_SIZE / 1024 / 1024}MB)`,
      }
    }
    
    // ตรวจสอบไฟล์ว่าง
    if (file.size === 0) {
      return {
        isValid: false,
        error: 'ไฟล์เสียงว่างเปล่า',
      }
    }
    
    return { isValid: true }
  } catch {
    return {
      isValid: false,
      error: VOICE_RECORDING_ERROR_MESSAGES.UNEXPECTED_ERROR,
    }
  }
}

/**
 * แปลงไฟล์เสียงเป็นรูปแบบที่ Whisper รองรับ
 */
export async function convertAudioForWhisper(audioBlob: Blob): Promise<Blob> {
  try {
    // ถ้าเป็น WAV อยู่แล้ว ไม่ต้องแปลง
    if (audioBlob.type === 'audio/wav' || audioBlob.type === 'audio/wave') {
      return audioBlob
    }
    
    // สำหรับรูปแบบอื่นๆ อาจต้องใช้ Web Audio API หรือ library อื่น
    // ตอนนี้จะส่งไฟล์ตรงไปเลย เพราะ Whisper รองรับหลายรูปแบบ
    return audioBlob
  } catch (conversionError) {
    console.error('Audio conversion failed:', conversionError)
    // Use conversionError for potential future error handling
    throw new Error(VOICE_RECORDING_ERROR_MESSAGES.FILE_CONVERSION_FAILED)
  }
}

/**
 * ประมาณค่า confidence score จากผลลัพธ์ Whisper
 */
function calculateConfidence(transcriptionResult: {
  text?: string
  segments?: Array<{ start: number; end: number; text: string }>
}): number {
  // Whisper ไม่ return confidence score โดยตรง
  // เราจะประมาณจากความยาวของข้อความและ segments
  if (!transcriptionResult.text) return 0
  
  const textLength = transcriptionResult.text.length
  const hasSegments = transcriptionResult.segments && transcriptionResult.segments.length > 0
  
  // คำนวณ confidence พื้นฐาน
  let confidence = 0.7 // base confidence
  
  // เพิ่ม confidence ถ้ามีข้อความยาว
  if (textLength > 10) confidence += 0.1
  if (textLength > 50) confidence += 0.1
  
  // เพิ่ม confidence ถ้ามี segments (แสดงว่า Whisper สามารถแบ่ง timeline ได้)
  if (hasSegments) confidence += 0.1
  
  return Math.min(confidence, 1.0)
}

/**
 * สร้าง prompt สำหรับ Whisper เพื่อปรับปรุงความแม่นยำ
 */
export function createWhisperPrompt(context?: string): string {
  let prompt = 'นี่คือการบันทึกเสียงภาษาไทย'
  
  if (context) {
    prompt += ` เกี่ยวกับ${context}`
  }
  
  // เพิ่มคำที่พบบ่อยในภาษาไทยเพื่อช่วย Whisper
  prompt += ' ฟ้า ครับ ค่ะ นะ จะ จัง เอา ให้ กับ และ หรือ เพื่อ ที่ ใน ของ'
  
  return prompt
}

/**
 * จัดการ batch transcription สำหรับไฟล์หลายๆ ไฟล์
 */
export async function batchTranscribeAudio(
  audioFiles: Blob[],
  options: TranscriptionOptions = {}
): Promise<TranscriptionResult[]> {
  const results: TranscriptionResult[] = []
  
  for (const audioBlob of audioFiles) {
    try {
      const result = await transcribeAudioForChat(audioBlob, options)
      results.push(result)
    } catch (error) {
      console.error('Batch transcription failed for one file:', error)
      results.push({
        text: '',
        confidence: 0,
      })
    }
  }
  
  return results
}