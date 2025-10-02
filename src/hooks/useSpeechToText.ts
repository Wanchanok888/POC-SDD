import { useState, useCallback, useRef, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { transcribeAudioForChat, validateAudioInput, createWhisperPrompt } from '@/api/speechToText'
import { 
  RECORDING_STATES, 
  VOICE_RECORDING_ERROR_MESSAGES,
  CHAT_VOICE_RECORDING_CONFIG 
} from '@/constants/audio'
import { CHAT_VOICE_CONFIG } from '@/constants/chat'

export interface SpeechToTextResult {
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

export interface SpeechToTextOptions {
  context?: string // Context for better transcription
  language?: string
  autoTranscribe?: boolean // Auto transcribe when recording stops
  enableEdit?: boolean // Allow editing before sending
}

/**
 * Hook สำหรับ Speech-to-Text สำหรับ Chat
 */
export function useSpeechToTextForChat(options: SpeechToTextOptions = {}) {
  const [transcriptionState, setTranscriptionState] = useState<keyof typeof RECORDING_STATES>('IDLE')
  const [transcribedText, setTranscribedText] = useState('')
  const [editableText, setEditableText] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [confidence, setConfidence] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)
  
  const audioFileRef = useRef<File | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Mutation สำหรับ transcribe audio
  const transcribeMutation = useMutation({
    mutationFn: async (audioFile: File) => {
      const validation = validateAudioInput(audioFile)
      if (!validation.isValid) {
        throw new Error(validation.error)
      }

      // สร้าง prompt สำหรับ Whisper
      const prompt = createWhisperPrompt(options.context)
      
      const result = await transcribeAudioForChat(audioFile, {
        language: options.language || CHAT_VOICE_CONFIG.WHISPER_LANGUAGE,
        prompt: prompt,
        response_format: 'verbose_json',
      })

      return result
    },
    onSuccess: (result) => {
      setTranscribedText(result.text)
      setEditableText(result.text)
      setConfidence(result.confidence || 0)
      setTranscriptionState('COMPLETED')
      setError(null)
      
      // ถ้าไม่เปิด edit mode ก็ส่งข้อความเลย
      if (!options.enableEdit) {
        // Call parent callback if provided
        onTranscriptionCompleteRef.current?.(result.text, result)
      } else {
        setIsEditing(true)
      }
    },
    onError: (error: Error) => {
      setError(error.message)
      setTranscriptionState('ERROR')
      console.error('Transcription failed:', error)
    },
  })

  const transcribeAudio = useCallback(async (audioFile: File) => {
    if (transcribeMutation.isPending) return

    audioFileRef.current = audioFile
    setTranscriptionState('PROCESSING')
    setError(null)
    
    transcribeMutation.mutate(audioFile)
  }, [transcribeMutation])

  const retryTranscription = useCallback(() => {
    if (audioFileRef.current) {
      transcribeAudio(audioFileRef.current)
    }
  }, [transcribeAudio])

  const acceptTranscription = useCallback(() => {
    if (isEditing && editableText.trim()) {
      setTranscribedText(editableText)
      setIsEditing(false)
      onTranscriptionCompleteRef.current?.(editableText, {
        text: editableText,
        confidence: confidence,
      })
    }
  }, [editableText, isEditing, confidence])

  const cancelTranscription = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    
    setTranscriptionState('IDLE')
    setTranscribedText('')
    setEditableText('')
    setIsEditing(false)
    setError(null)
    setConfidence(0)
    audioFileRef.current = null
  }, [])

  const editTranscription = useCallback(() => {
    if (transcribedText) {
      setEditableText(transcribedText)
      setIsEditing(true)
    }
  }, [transcribedText])

  // Callback function ref to avoid dependency issues
  const onTranscriptionCompleteRef = useRef<((text: string, result: SpeechToTextResult) => void) | undefined>(undefined)

  const setOnTranscriptionComplete = useCallback((callback: (text: string, result: SpeechToTextResult) => void) => {
    onTranscriptionCompleteRef.current = callback
  }, [])

  // Cleanup effect
  useEffect(() => {
    const abortController = abortControllerRef.current
    return () => {
      if (abortController) {
        abortController.abort()
      }
      audioFileRef.current = null
      onTranscriptionCompleteRef.current = undefined
    }
  }, [])

  return {
    // State
    state: transcriptionState,
    transcribedText,
    editableText,
    isEditing,
    confidence,
    error,
    isProcessing: transcribeMutation.isPending,
    
    // Actions
    transcribeAudio,
    retryTranscription,
    acceptTranscription,
    cancelTranscription,
    editTranscription,
    setEditableText,
    setOnTranscriptionComplete,
    
    // Helpers
    canRetry: transcriptionState === 'ERROR' && audioFileRef.current !== null,
    hasResult: transcribedText.length > 0,
    isReady: transcriptionState === 'IDLE',
  }
}

/**
 * Hook สำหรับ Voice Input พร้อม Speech-to-Text integration
 */
export function useVoiceInputWithTranscription(options: SpeechToTextOptions = {}) {
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [recordingState, setRecordingState] = useState<keyof typeof RECORDING_STATES>('IDLE')
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const speechToText = useSpeechToTextForChat({
    ...options,
    autoTranscribe: options.autoTranscribe ?? true,
    enableEdit: options.enableEdit ?? true,
  })

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      setRecordingState('STOPPING')
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
    }
  }, [isRecording])

  const startRecording = useCallback(async () => {
    try {
      setRecordingState('PREPARING')
      
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: CHAT_VOICE_RECORDING_CONFIG.SAMPLE_RATE,
          channelCount: 1,
          echoCancellation: CHAT_VOICE_RECORDING_CONFIG.ECHO_CANCELLATION,
          noiseSuppression: CHAT_VOICE_RECORDING_CONFIG.NOISE_REDUCTION,
          autoGainControl: CHAT_VOICE_RECORDING_CONFIG.AUTO_GAIN_CONTROL,
        },
      })

      streamRef.current = stream
      chunksRef.current = []

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: CHAT_VOICE_RECORDING_CONFIG.PREFERRED_MIME_TYPE,
      })

      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: CHAT_VOICE_RECORDING_CONFIG.PREFERRED_MIME_TYPE,
        })
        setAudioBlob(blob)
        setRecordingState('COMPLETED')

        // Auto transcribe if enabled
        if (options.autoTranscribe && blob.size > 0) {
          const audioFile = new File([blob], 'recording.wav', {
            type: CHAT_VOICE_RECORDING_CONFIG.PREFERRED_MIME_TYPE,
          })
          speechToText.transcribeAudio(audioFile)
        }
      }

      mediaRecorder.start(1000) // Collect data every second
      setIsRecording(true)
      setRecordingState('RECORDING')
      setRecordingTime(0)

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          const newTime = prev + 1000
          
          // Auto stop if max duration reached
          if (newTime >= CHAT_VOICE_RECORDING_CONFIG.MAX_RECORDING_DURATION) {
            // Use ref to avoid circular dependency
            if (mediaRecorderRef.current && isRecording) {
              mediaRecorderRef.current.stop()
            }
            return prev
          }
          
          return newTime
        })
      }, 1000)

    } catch (error: unknown) {
      console.error('Failed to start recording:', error)
      setRecordingState('ERROR')
      
      if (error instanceof Error && error.name === 'NotAllowedError') {
        // Handle microphone access denied
        console.error(VOICE_RECORDING_ERROR_MESSAGES.MICROPHONE_ACCESS_DENIED)
      } else {
        // Handle other recording errors
        console.error(VOICE_RECORDING_ERROR_MESSAGES.RECORDING_FAILED)
      }
    }
  }, [options.autoTranscribe, speechToText, isRecording])

  const cancelRecording = useCallback(() => {
    if (isRecording) {
      stopRecording()
    }
    
    setAudioBlob(null)
    setRecordingTime(0)
    setRecordingState('IDLE')
    speechToText.cancelTranscription()
  }, [isRecording, stopRecording, speechToText])

  // Cleanup effect for voice input
  useEffect(() => {
    return () => {
      // Cleanup recording resources
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop()
      }
      
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      
      // Reset refs
      mediaRecorderRef.current = null
      streamRef.current = null
      timerRef.current = null
      chunksRef.current = []
    }
  }, [isRecording])

  return {
    // Recording state
    isRecording,
    recordingTime,
    recordingState,
    audioBlob,
    
    // Recording actions
    startRecording,
    stopRecording,
    cancelRecording,
    
    // Speech-to-text integration
    ...speechToText,
    
    // Combined helpers
    canStartRecording: recordingState === 'IDLE' && speechToText.isReady,
    isProcessingAudio: recordingState === 'STOPPING' || speechToText.isProcessing,
  }
}