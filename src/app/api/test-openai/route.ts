import { NextResponse } from 'next/server'
import { openai, OPENAI_MODELS } from '@/lib/openai'

export async function GET() {
  try {
    if (!openai) {
      return NextResponse.json(
        { error: 'OpenAI not configured', status: 'error' },
        { status: 500 }
      )
    }

    console.log('Testing OpenAI connection...')
    
    const completion = await openai.chat.completions.create({
      model: OPENAI_MODELS.CHAT,
      messages: [
        {
          role: 'user',
          content: 'Say "Hello, connection successful!"'
        }
      ],
      max_tokens: 20,
      temperature: 0,
    })

    const response = completion.choices[0]?.message?.content || ''
    
    return NextResponse.json({
      status: 'success',
      message: 'OpenAI API working correctly',
      response: response,
      model_used: OPENAI_MODELS.CHAT,
      token_usage: completion.usage?.total_tokens || 0
    })

  } catch (error) {
    console.error('OpenAI test error:', error)
    
    return NextResponse.json({
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
      details: error
    }, { status: 500 })
  }
}