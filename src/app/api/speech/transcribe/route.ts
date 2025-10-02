import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@/lib/openai'
import { CHAT_VOICE_CONFIG, CHAT_ERROR_MESSAGES } from '@/constants/chat'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      )
    }

    // ตรวจสอบขนาดไฟล์
    if (audioFile.size > CHAT_VOICE_CONFIG.WHISPER_MAX_FILE_SIZE) {
      return NextResponse.json(
        { 
          error: `File too large. Maximum size is ${CHAT_VOICE_CONFIG.WHISPER_MAX_FILE_SIZE / 1024 / 1024}MB` 
        },
        { status: 400 }
      )
    }

    // รับ parameters จาก form data
    const model = formData.get('model') as string || CHAT_VOICE_CONFIG.WHISPER_MODEL
    const language = formData.get('language') as string || CHAT_VOICE_CONFIG.WHISPER_LANGUAGE
    const responseFormat = formData.get('response_format') as string || 'verbose_json'
    const temperature = parseFloat(formData.get('temperature') as string || '0')
    const prompt = formData.get('prompt') as string || undefined

    // ตรวจสอบ OpenAI client
    if (!openai) {
      return NextResponse.json(
        { error: CHAT_ERROR_MESSAGES.API_KEY_MISSING },
        { status: 500 }
      )
    }

    // เรียก Whisper API
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: model,
      language: language,
      response_format: responseFormat as 'json' | 'text' | 'srt' | 'verbose_json' | 'vtt',
      temperature: temperature,
      prompt: prompt,
    })

    // จัดการผลลัพธ์ตาม response_format
    if (responseFormat === 'text') {
      return NextResponse.json({
        text: String(transcription),
        confidence: 0.7, // Default confidence for text format
      })
    }

    // กรณี JSON format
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

    // คำนวณ confidence score
    const confidence = calculateConfidence(result)

    return NextResponse.json({
      text: result.text || '',
      confidence: confidence,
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
    })

  } catch (error: unknown) {
    console.error('Speech transcription API error:', error)
    
    // จัดการ error ตาม OpenAI error types
    const errorWithCode = error as { code?: string }
    
    if (error instanceof Error && 'code' in errorWithCode && errorWithCode.code === 'invalid_api_key') {
      return NextResponse.json(
        { error: CHAT_ERROR_MESSAGES.API_KEY_MISSING },
        { status: 401 }
      )
    }
    
    if (error instanceof Error && 'code' in errorWithCode && errorWithCode.code === 'rate_limit_exceeded') {
      return NextResponse.json(
        { error: CHAT_ERROR_MESSAGES.RATE_LIMIT_EXCEEDED },
        { status: 429 }
      )
    }
    
    if (error instanceof Error && 'code' in errorWithCode && errorWithCode.code === 'invalid_request_error') {
      return NextResponse.json(
        { error: 'Invalid audio file format or parameters' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: CHAT_ERROR_MESSAGES.UNEXPECTED_ERROR },
      { status: 500 }
    )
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