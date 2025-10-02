import { NextRequest, NextResponse } from 'next/server'
import { openai, OPENAI_MODELS, OPENAI_SETTINGS } from '@/lib/openai'
import { SYSTEM_PROMPTS } from '@/constants/chat'

export async function POST(request: NextRequest) {
  try {
    if (!openai) {
      return NextResponse.json(
        { error: 'OpenAI not configured' },
        { status: 500 }
      )
    }
    const { messages, recordContext } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      )
    }

    // Format messages for OpenAI API
    const systemPrompt = recordContext 
      ? `${SYSTEM_PROMPTS.DEFAULT}

บริบทที่ได้รับ:
"""
${recordContext}
"""

กรุณา:
1. ตอบคำถามด้วยภาษาไทยที่เข้าใจง่าย
2. อ้างอิงเนื้อหาจากบริบทที่ได้รับเป็นหลัก
3. หากไม่มีข้อมูลเพียงพอ ให้บอกว่าไม่สามารถตอบได้
4. ตอบอย่างละเอียดและเป็นประโยชน์
5. รักษาโทนที่เป็นมิตรและช่วยเหลือ`
      : SYSTEM_PROMPTS.DEFAULT

    const formattedMessages = [
      {
        role: 'system' as const,
        content: systemPrompt
      },
      ...messages
    ]

    const startTime = Date.now()

    const completion = await openai.chat.completions.create({
      model: OPENAI_MODELS.CHAT,
      messages: formattedMessages,
      max_tokens: OPENAI_SETTINGS.MAX_TOKENS,
      temperature: OPENAI_SETTINGS.TEMPERATURE,
    })

    const response = completion.choices[0]?.message?.content || ''
    const tokenUsage = completion.usage?.total_tokens || 0
    const responseTime = Date.now() - startTime

    return NextResponse.json({
      content: response,
      model_used: OPENAI_MODELS.CHAT,
      token_usage: tokenUsage,
      response_time: responseTime,
      finish_reason: completion.choices[0]?.finish_reason || 'stop'
    })

  } catch (error) {
    console.error('Error in chat API:', error)
    
    // Handle specific OpenAI errors
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}