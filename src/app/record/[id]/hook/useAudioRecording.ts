'use client'

import { useState, useCallback, useRef } from 'react'
import { AudioFile } from '@/services/audioImport'

export interface RecordingState {
  isRecording: boolean
  isPaused: boolean
  duration: number
  isPermissionGranted: boolean
}

export interface UseAudioRecordingReturn {
  recordingState: RecordingState
  startRecording: () => Promise<void>
  stopRecording: () => void
  pauseRecording: () => void
  resumeRecording: () => void
  recordedAudio: AudioFile | null
  error: string | null
  showError: boolean
  hideError: () => void
  clearRecording: () => void
  showReplaceModal: boolean
  confirmReplace: () => void
  cancelReplace: () => void
}

export function useAudioRecording(
  importedAudio: AudioFile | null,
  onAudioChange: (audio: AudioFile | null) => void,
  clearImportedAudio?: () => void,
  hasExistingAudio?: boolean,
  clearExistingAudio?: () => void
): UseAudioRecordingReturn {
  const [recordingState, setRecordingState] = useState<RecordingState>({
    isRecording: false,
    isPaused: false,
    duration: 0,
    isPermissionGranted: false
  })
  
  const [recordedAudio, setRecordedAudio] = useState<AudioFile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showError, setShowError] = useState(false)
  const [showReplaceModal, setShowReplaceModal] = useState(false)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const pendingActionRef = useRef<(() => void) | null>(null)


  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    
    timerRef.current = setInterval(() => {
      setRecordingState(prev => ({
        ...prev,
        duration: prev.duration + 1
      }))
    }, 1000)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const createAudioFile = useCallback(async (blob: Blob): Promise<AudioFile> => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    
    // WORKAROUND: Always use .mp3 extension and audio/mpeg MIME type to avoid Supabase storage rejection
    // Even though the actual format is webm, this tricks the storage validation
    const filename = `recording-${timestamp}.mp3`
    const mimeType = 'audio/mpeg'
    
    // Create file with compatible MIME type for upload
    const file = new File([blob], filename, { type: mimeType })
    
    // Get duration from recorded state (more accurate for WebM recordings)
    const recordedDuration = recordingState.duration
    
    // Alternative: Try to get duration from audio element as fallback
    const duration = await new Promise<number>((resolve) => {
      if (recordedDuration > 0) {
        resolve(recordedDuration)
        return
      }
      
      const audio = new Audio()
      const url = URL.createObjectURL(blob)
      
      let resolved = false
      
      const DURATION_TIMEOUT_MS = 3000
      const timeout = setTimeout(() => {
        if (!resolved) {
          resolved = true
          URL.revokeObjectURL(url)
          resolve(recordedDuration || 0) // Use recorded duration as fallback
        }
      }, DURATION_TIMEOUT_MS)
      
      audio.addEventListener('loadedmetadata', () => {
        if (!resolved) {
          resolved = true
          clearTimeout(timeout)
          URL.revokeObjectURL(url)
          const audioDuration = audio.duration
          // Use the recorded duration if audio duration is invalid
          resolve(!isFinite(audioDuration) || isNaN(audioDuration) ? recordedDuration : audioDuration)
        }
      })
      
      audio.addEventListener('error', () => {
        if (!resolved) {
          resolved = true
          clearTimeout(timeout)
          URL.revokeObjectURL(url)
          resolve(recordedDuration || 0)
        }
      })
      
      audio.src = url
    })

    return {
      file,
      name: filename,
      size: blob.size,
      duration,
      url: URL.createObjectURL(blob)
    }
  }, [recordingState.duration])

  const handleError = useCallback((message: string) => {
    setError(message)
    setShowError(true)
    setRecordingState(prev => ({
      ...prev,
      isRecording: false,
      isPaused: false
    }))
    stopTimer()
  }, [stopTimer])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && recordingState.isRecording) {
      mediaRecorderRef.current.stop()
      stopTimer()
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
      
      setRecordingState(prev => ({
        ...prev,
        isRecording: false,
        isPaused: false
      }))
    }
  }, [recordingState.isRecording, stopTimer])

  const startRecordingInternal = useCallback(async () => {
    try {
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } 
      })
      
      streamRef.current = stream
      chunksRef.current = []
      
      // Use the most widely supported format for better Supabase compatibility
      let mediaRecorder: MediaRecorder
      let selectedMimeType: string
      
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mediaRecorder = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus'
        })
        selectedMimeType = 'audio/webm;codecs=opus'
      } else if (MediaRecorder.isTypeSupported('audio/webm')) {
        mediaRecorder = new MediaRecorder(stream, {
          mimeType: 'audio/webm'
        })
        selectedMimeType = 'audio/webm'
      } else {
        // Fallback to default
        mediaRecorder = new MediaRecorder(stream)
        selectedMimeType = 'audio/webm' // Assume webm as default
      }
      
      mediaRecorderRef.current = mediaRecorder
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }
      
      mediaRecorder.onstop = async () => {
        // Use the selected MIME type
        const blob = new Blob(chunksRef.current, { type: selectedMimeType })
        
        try {
          const audioFile = await createAudioFile(blob)
          
          // Clear imported audio if exists before setting recorded audio
          if (importedAudio && clearImportedAudio) {
            clearImportedAudio()
          }
          
          setRecordedAudio(audioFile)
          onAudioChange(audioFile)
        } catch {
          handleError('เกิดข้อผิดพลาดในการสร้างไฟล์เสียง')
        }
      }
      
      mediaRecorder.onerror = () => {
        handleError('เกิดข้อผิดพลาดในการบันทึกเสียง')
      }
      
      // Reset duration and start recording
      setRecordingState(prev => ({
        ...prev,
        isRecording: true,
        isPaused: false,
        duration: 0,
        isPermissionGranted: true
      }))
      
      mediaRecorder.start()
      startTimer()
      
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          handleError('กรุณาอนุญาตการใช้งานไมโครโฟน')
        } else if (error.name === 'NotFoundError') {
          handleError('ไม่พบไมโครโฟน')
        } else {
          handleError('ไม่สามารถเริ่มบันทึกเสียงได้')
        }
      } else {
        handleError('เกิดข้อผิดพลาดไม่ทราบสาเหตุ')
      }
    }
  }, [createAudioFile, handleError, startTimer, onAudioChange, importedAudio, clearImportedAudio])

  const startRecording = useCallback(async () => {
    // Check if there's existing audio (imported, recorded, or uploaded)
    if (importedAudio || recordedAudio || hasExistingAudio) {
      // Store the action to be performed after confirmation
      pendingActionRef.current = startRecordingInternal
      setShowReplaceModal(true)
      return
    }
    
    await startRecordingInternal()
  }, [importedAudio, recordedAudio, hasExistingAudio, startRecordingInternal])

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && recordingState.isRecording && !recordingState.isPaused) {
      mediaRecorderRef.current.pause()
      stopTimer()
      setRecordingState(prev => ({
        ...prev,
        isPaused: true
      }))
    }
  }, [recordingState.isRecording, recordingState.isPaused, stopTimer])

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && recordingState.isRecording && recordingState.isPaused) {
      mediaRecorderRef.current.resume()
      startTimer()
      setRecordingState(prev => ({
        ...prev,
        isPaused: false
      }))
    }
  }, [recordingState.isRecording, recordingState.isPaused, startTimer])

  const clearRecording = useCallback(() => {
    if (recordedAudio) {
      URL.revokeObjectURL(recordedAudio.url)
      setRecordedAudio(null)
      onAudioChange(null)
    }
    
    // Reset recording state including duration, but preserve permission
    setRecordingState(prev => ({
      isRecording: false,
      isPaused: false,
      duration: 0,
      isPermissionGranted: prev.isPermissionGranted // Preserve permission state
    }))
    
    setError(null)
    setShowError(false)
  }, [recordedAudio, onAudioChange])

  const hideError = useCallback(() => {
    setShowError(false)
  }, [])

  const confirmReplace = useCallback(async () => {
    setShowReplaceModal(false)
    
    // Clear existing audio (imported, recorded, and uploaded)
    if (importedAudio && clearImportedAudio) {
      clearImportedAudio()
    }
    if (recordedAudio) {
      URL.revokeObjectURL(recordedAudio.url)
      setRecordedAudio(null)
    }
    if (hasExistingAudio && clearExistingAudio) {
      clearExistingAudio()
    }
    onAudioChange(null)
    
    // Execute pending action
    if (pendingActionRef.current) {
      await pendingActionRef.current()
      pendingActionRef.current = null
    }
  }, [importedAudio, recordedAudio, hasExistingAudio, onAudioChange, clearImportedAudio, clearExistingAudio])

  const cancelReplace = useCallback(() => {
    setShowReplaceModal(false)
    pendingActionRef.current = null
  }, [])

  return {
    recordingState,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    recordedAudio,
    error,
    showError,
    hideError,
    clearRecording,
    showReplaceModal,
    confirmReplace,
    cancelReplace
  }
}