import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { transcribeAudioForChat } from '@/api/speechToText'
import { createAudioFile, validateAudioFile } from '@/utils/audioUtils'
import { safeDatabaseUpdate, createSuccessResponse, createErrorResponse } from '@/utils/apiUtils'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: recordId } = await params


    // Get record data
    const { data: record, error: recordError } = await supabaseAdmin
      .from('records')
      .select('audio_url, audio_filename')
      .eq('id', recordId)
      .single()

    if (recordError || !record) {
      return NextResponse.json(
        { error: 'Record not found' },
        { status: 404 }
      )
    }

    if (!record.audio_url) {
      return NextResponse.json(
        { error: 'No audio file found for this record' },
        { status: 400 }
      )
    }

    // Download audio file from Supabase storage
    const audioResponse = await fetch(record.audio_url)
    if (!audioResponse.ok) {
      throw new Error('Failed to download audio file')
    }

    const audioBlob = await audioResponse.blob()
    const audioFile = createAudioFile(
      audioBlob, 
      record.audio_filename || 'audio.mp3',
      'audio/mpeg'
    )

    // Validate audio file
    const validation = validateAudioFile(audioFile)
    if (!validation.isValid) {
      return NextResponse.json(
        createErrorResponse(validation.error!),
        { status: 400 }
      )
    }


    // Update processing status
    await supabaseAdmin
      .from('records')
      .update({
        processing_status: 'processing',
        processing_progress: 10,
        processing_error: null
      })
      .eq('id', recordId)

    try {
      // Process with Whisper using our enhanced function
      
      const result = await transcribeAudioForChat(audioBlob, {
        language: 'th',
        response_format: 'verbose_json',
        temperature: 0.1
      })


      const confidence = result.confidence || 0.85

      // Update record with transcription results using safe utility  
      const updateResult = await safeDatabaseUpdate(
        async () => {
          const { data, error } = await supabaseAdmin
            .from('records')
            .update({
              transcript: result.text || null,
              transcript_confidence: confidence,
              transcript_language: result.language || 'th',
              processing_status: 'completed',
              processing_progress: 100,
              processing_error: null
            })
            .eq('id', recordId)
            .select()
          
          return { data, error }
        },
        'record'
      )

      if (!updateResult.success) {
        // Update with error status
        await supabaseAdmin
          .from('records')
          .update({
            processing_status: 'error',
            processing_error: updateResult.error
          })
          .eq('id', recordId)
        
        throw new Error(updateResult.error)
      }


      return NextResponse.json(
        createSuccessResponse({
          transcript: result.text,
          confidence: confidence,
          language: result.language || 'th',
          duration: result.duration,
          segments: result.segments
        })
      )

    } catch (transcriptionError) {
      
      // Update record with error
      await supabaseAdmin
        .from('records')
        .update({
          processing_status: 'error',
          processing_error: transcriptionError instanceof Error ? transcriptionError.message : 'Transcription failed'
        })
        .eq('id', recordId)

      return NextResponse.json(
        { error: 'Transcription failed', details: transcriptionError instanceof Error ? transcriptionError.message : 'Unknown error' },
        { status: 500 }
      )
    }

  } catch (error) {
    
    return NextResponse.json(
      { error: 'Audio processing failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}