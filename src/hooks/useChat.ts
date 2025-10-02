import { useState, useEffect, useCallback, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  sendChatMessage,
  getChatHistory,
  saveChatMessage,
  clearChatHistory,
  createChatSession,
  generateInitialSummaryAndQuestions,
  processSuggestedQuestion,
  updateChatSessionActivity,
  validateChatInput
} from '@/api/chat'

/**
 * Hook for managing chat messages and history
 */
export function useChatMessages(recordId: string) {
  const queryClient = useQueryClient()

  // Query for chat history
  const {
    data: messages = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['chat-messages', recordId],
    queryFn: () => getChatHistory(recordId),
    enabled: !!recordId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes
  })

  // Mutation for sending messages
  const sendMessageMutation = useMutation({
    mutationFn: async ({ 
      message, 
      context 
    }: { 
      message: string
      context: string 
    }) => {
      // Validate input first
      const validation = validateChatInput(message)
      if (!validation.isValid) {
        throw new Error(validation.error)
      }

      // Save user message first
      const userMessage = await saveChatMessage({
        record_id: recordId,
        role: 'user',
        content: message,
        status: 'sent'
      })

      // Get AI response
      const aiResponse = await sendChatMessage(recordId, message, context, messages)

      // Save AI response
      const assistantMessage = await saveChatMessage({
        record_id: recordId,
        role: 'assistant',
        content: aiResponse.content,
        model_used: aiResponse.model_used,
        token_usage: aiResponse.token_usage,
        response_time: aiResponse.response_time,
        status: 'received'
      })

      // Update session activity
      await updateChatSessionActivity(
        recordId, 
        messages.length + 2, 
        (messages.reduce((sum, msg) => sum + (msg.token_usage || 0), 0)) + aiResponse.token_usage
      )

      return { userMessage, assistantMessage, aiResponse }
    },
    onSuccess: () => {
      // Invalidate and refetch chat messages
      queryClient.invalidateQueries({ queryKey: ['chat-messages', recordId] })
      queryClient.invalidateQueries({ queryKey: ['chat-session', recordId] })
    },
    onError: (error) => {
      console.error('Error sending chat message:', error)
    }
  })

  // Mutation for clearing chat history
  const clearHistoryMutation = useMutation({
    mutationFn: () => clearChatHistory(recordId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat-messages', recordId] })
      queryClient.invalidateQueries({ queryKey: ['chat-session', recordId] })
    }
  })

  return {
    messages,
    isLoading,
    error,
    refetch,
    sendMessage: sendMessageMutation.mutate,
    isSending: sendMessageMutation.isPending,
    sendError: sendMessageMutation.error,
    clearHistory: clearHistoryMutation.mutate,
    isClearing: clearHistoryMutation.isPending,
    clearError: clearHistoryMutation.error
  }
}

/**
 * Hook for managing chat session
 */
export function useChatSession(recordId: string) {
  // Query for chat session
  const {
    data: session,
    isLoading,
    error
  } = useQuery({
    queryKey: ['chat-session', recordId],
    queryFn: () => createChatSession(recordId),
    enabled: !!recordId,
    staleTime: 1000 * 60 * 10, // 10 minutes
  })

  return {
    session,
    isLoading,
    error
  }
}

/**
 * Hook for generating initial summary and questions
 */
export function useInitialSummary(transcript: string, recordId: string, enabled: boolean = true) {
  const {
    data: summaryData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['initial-summary', recordId, transcript],
    queryFn: () => generateInitialSummaryAndQuestions(transcript, recordId),
    enabled: enabled && !!transcript && transcript.length > 10 && !!recordId,
    staleTime: Infinity, // Never refetch automatically - only manually
    gcTime: 1000 * 60 * 60, // 1 hour
    retry: false, // Don't retry failed requests automatically
    refetchOnMount: false, // Don't refetch when component mounts
    refetchOnWindowFocus: false, // Don't refetch when window gains focus
    refetchOnReconnect: false, // Don't refetch when network reconnects
  })

  return {
    summaryData,
    isLoading,
    error,
    refetch
  }
}

/**
 * Hook for processing suggested questions
 */
export function useSuggestedQuestion(recordId: string) {
  const queryClient = useQueryClient()
  const { messages } = useChatMessages(recordId)

  const processSuggestionMutation = useMutation({
    mutationFn: async ({ 
      question, 
      context 
    }: { 
      question: string
      context: string 
    }) => {
      // Save user question (marked as suggested)
      const userMessage = await saveChatMessage({
        record_id: recordId,
        role: 'user',
        content: question,
        is_suggested_question: true,
        status: 'sent'
      })

      // Get AI response
      const aiResponse = await processSuggestedQuestion(recordId, question, context, messages)

      // Save AI response
      const assistantMessage = await saveChatMessage({
        record_id: recordId,
        role: 'assistant',
        content: aiResponse.content,
        model_used: aiResponse.model_used,
        token_usage: aiResponse.token_usage,
        response_time: aiResponse.response_time,
        status: 'received'
      })

      // Update session activity
      await updateChatSessionActivity(
        recordId, 
        messages.length + 2, 
        (messages.reduce((sum, msg) => sum + (msg.token_usage || 0), 0)) + aiResponse.token_usage
      )

      return { userMessage, assistantMessage, aiResponse }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat-messages', recordId] })
      queryClient.invalidateQueries({ queryKey: ['chat-session', recordId] })
    }
  })

  return {
    processSuggestion: processSuggestionMutation.mutate,
    isProcessing: processSuggestionMutation.isPending,
    error: processSuggestionMutation.error
  }
}

/**
 * Hook for managing chat UI state
 */
export function useChatState() {
  const [isComposing, setIsComposing] = useState(false)
  const [currentMessage, setCurrentMessage] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(true)
  const [isVoiceMode, setIsVoiceMode] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const handleMessageChange = useCallback((message: string) => {
    setCurrentMessage(message)
    setIsComposing(message.length > 0)
  }, [])

  const clearCurrentMessage = useCallback(() => {
    setCurrentMessage('')
    setIsComposing(false)
  }, [])

  const toggleVoiceMode = useCallback(() => {
    setIsVoiceMode(prev => !prev)
  }, [])

  return {
    isComposing,
    currentMessage,
    showSuggestions,
    isVoiceMode,
    messagesEndRef,
    handleMessageChange,
    clearCurrentMessage,
    toggleVoiceMode,
    setShowSuggestions,
    scrollToBottom
  }
}

/**
 * Hook for voice input functionality
 */
export function useVoiceInput() {
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const startRecording = useCallback(async () => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true
        }
      })

      streamRef.current = stream

      // Set up audio context for level monitoring
      audioContextRef.current = new AudioContext()
      analyserRef.current = audioContextRef.current.createAnalyser()
      const source = audioContextRef.current.createMediaStreamSource(stream)
      source.connect(analyserRef.current)

      // Set up media recorder
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })

      const audioChunks: Blob[] = []

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data)
        }
      }

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm;codecs=opus' })
        setIsProcessing(true)
        
        try {
          // Here you would process the audio with Whisper API
          // For now, we'll just resolve with a placeholder
          await new Promise(resolve => setTimeout(resolve, 1000))
          console.log('Audio processed:', audioBlob)
          
        } catch (error) {
          setError('Failed to process audio')
          console.error('Audio processing error:', error)
        } finally {
          setIsProcessing(false)
        }
      }

      mediaRecorderRef.current.start(1000) // Collect data every second
      setIsRecording(true)
      setDuration(0)

      // Start duration timer and audio level monitoring
      intervalRef.current = setInterval(() => {
        setDuration(prev => prev + 0.1)
        
        // Update audio level
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
          analyserRef.current.getByteFrequencyData(dataArray)
          const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length
          setAudioLevel(average / 255) // Normalize to 0-1
        }
      }, 100)

    } catch (error) {
      setError('Failed to start recording. Please check microphone permissions.')
      console.error('Recording error:', error)
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
    }

    if (audioContextRef.current) {
      audioContextRef.current.close()
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    setIsRecording(false)
    setAudioLevel(0)
    setDuration(0)
  }, [isRecording])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecording()
    }
  }, [stopRecording])

  return {
    isRecording,
    isProcessing,
    audioLevel,
    duration,
    error,
    startRecording,
    stopRecording,
    clearError: () => setError(null)
  }
}

/**
 * Hook for chat notifications and feedback
 */
export function useChatNotifications() {
  const [notifications, setNotifications] = useState<{
    id: string
    type: 'success' | 'error' | 'info' | 'warning'
    message: string
    duration?: number
  }[]>([])

  const addNotification = useCallback((
    type: 'success' | 'error' | 'info' | 'warning',
    message: string,
    duration: number = 5000
  ) => {
    const id = Date.now().toString()
    const notification = { id, type, message, duration }
    
    setNotifications(prev => [...prev, notification])

    // Auto-remove after duration
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id))
    }, duration)
  }, [])

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const clearAllNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications
  }
}

/**
 * Combined hook for complete chat functionality
 */
export function useChat(recordId: string, transcript: string) {
  const chatMessages = useChatMessages(recordId)
  const chatSession = useChatSession(recordId)
  
  // Track if we should load initial summary (only when no messages exist)
  const shouldLoadInitialSummary = chatMessages.messages.length === 0
  const initialSummary = useInitialSummary(transcript, recordId, shouldLoadInitialSummary)
  
  const suggestedQuestion = useSuggestedQuestion(recordId)
  const chatState = useChatState()
  const voiceInput = useVoiceInput()
  const notifications = useChatNotifications()

  // Custom clear history with refetch
  const clearHistoryWithRefetch = useCallback(async () => {
    try {
      await chatMessages.clearHistory()
      // Refetch summary after clearing messages
      if (transcript) {
        initialSummary.refetch()
      }
    } catch (error) {
      console.error('Failed to clear history:', error)
      throw error
    }
  }, [chatMessages, initialSummary, transcript])

  // Auto-scroll when messages change
  useEffect(() => {
    if (chatMessages.messages.length > 0) {
      chatState.scrollToBottom()
    }
  }, [chatMessages.messages.length, chatState])

  // Show/hide suggestions based on message count
  useEffect(() => {
    chatState.setShowSuggestions(chatMessages.messages.length === 0 && !!initialSummary.summaryData)
  }, [chatMessages.messages.length, initialSummary.summaryData, chatState])

  // Handle notifications
  useEffect(() => {
    if (chatMessages.sendError) {
      notifications.addNotification('error', 'ไม่สามารถส่งข้อความได้ กรุณาลองใหม่')
    }
  }, [chatMessages.sendError, notifications])

  useEffect(() => {
    if (voiceInput.error) {
      notifications.addNotification('error', voiceInput.error)
    }
  }, [voiceInput.error, notifications])

  return {
    // Chat messages
    messages: chatMessages.messages,
    isLoading: chatMessages.isLoading,
    sendMessage: chatMessages.sendMessage,
    isSending: chatMessages.isSending,
    clearHistory: clearHistoryWithRefetch,
    isClearing: chatMessages.isClearing,

    // Chat session
    session: chatSession.session,
    sessionLoading: chatSession.isLoading,

    // Initial summary
    summaryData: initialSummary.summaryData,
    summaryLoading: initialSummary.isLoading,

    // Suggested questions
    processSuggestion: suggestedQuestion.processSuggestion,
    isProcessing: suggestedQuestion.isProcessing,

    // Chat state
    ...chatState,

    // Voice input
    voiceInput,

    // Notifications
    notifications: notifications.notifications,
    addNotification: notifications.addNotification,
    removeNotification: notifications.removeNotification
  }
}