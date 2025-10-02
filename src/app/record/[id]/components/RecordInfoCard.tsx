import { Box, Stack } from '@mui/material'
import { useState, useRef, useCallback, useEffect, useMemo } from 'react'
import { useAudioImport } from '../hook/useAudioImport'
import { useAudioRecording } from '../hook/useAudioRecording'
import ConfirmReplaceModal from './ConfirmReplaceModal'
import { AudioFile as AudioFileType } from '@/services/audioImport'
import { useUploadAudioFile, useRemoveAudioFromRecord } from '@/hooks/useAudioFiles'
import { AudioMetadata } from '@/api/audioFiles'
import AudioUploadSection from './AudioUploadSection'
import AudioRecordingSection from './AudioRecordingSection'
import AudioControlsSection from './AudioControlsSection'
import NotificationToasts from './NotificationToasts'

interface RecordInfoCardProps {
  recordId: string
  recordData?: {
    id: string
    title: string
    icon: string
    icon_color: string
    audio_url?: string | null
    audio_filename?: string | null
    audio_duration?: number | null
    audio_size?: number | null
    audio_type?: string | null
  }
}

export default function RecordInfoCard({ recordId, recordData }: RecordInfoCardProps) {
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [, setCurrentAudio] = useState<AudioFileType | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null!)
  
  // Database mutations
  const uploadAudioMutation = useUploadAudioFile()
  const removeAudioMutation = useRemoveAudioFromRecord()
  
  // Remove audio from record - defined early for use in useAudioRecording
  const handleRemoveAudio = useCallback(async () => {
    if (!recordId) return
    
    // Extract full path from URL: /storage/v1/object/public/audio-files/{path}
    let audioPath: string | undefined
    if (recordData?.audio_url) {
      const url = recordData.audio_url
      const bucketIndex = url.indexOf('/audio-files/')
      if (bucketIndex !== -1) {
        audioPath = url.substring(bucketIndex + 13) // Remove '/audio-files/' prefix
      }
    }

    await removeAudioMutation.mutateAsync({
      recordId,
      audioPath
    })
  }, [recordId, recordData?.audio_url, removeAudioMutation])
  
  const {
    isDragOver,
    isLoading,
    audioFile,
    error: importError,
    showError: showImportError,
    handleFileSelect: originalHandleFileSelect,
    handleDrop: originalHandleDrop,
    handleDragOver,
    handleDragLeave,
    clearAudio,
    hideError: hideImportError,
    resetFileInput
  } = useAudioImport(fileInputRef)

  const {
    recordingState,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    recordedAudio,
    error: recordingError,
    showError: showRecordingError,
    hideError: hideRecordingError,
    clearRecording,
    showReplaceModal,
    confirmReplace,
    cancelReplace
  } = useAudioRecording(
    audioFile, 
    setCurrentAudio, 
    () => { clearAudio(); resetFileInput(); },
    Boolean(recordData?.audio_url && recordData?.audio_filename),
    handleRemoveAudio
  )

  // Handle automatic upload after file selection/recording
  const uploadAudioFile = useCallback(async (audioFileToUpload: AudioFileType) => {
    if (!recordId) return
    
    setIsUploading(true)
    setUploadProgress(0)

    const metadata: AudioMetadata = {
      filename: audioFileToUpload.name,
      size: audioFileToUpload.size,
      duration: audioFileToUpload.duration || 0,
      type: audioFileToUpload.file.type,
      recordingMethod: audioFile ? 'import' : 'recording'
    }

    try {
      const result = await uploadAudioMutation.mutateAsync({
        recordId,
        file: audioFileToUpload.file,
        metadata,
        onProgress: (progress) => setUploadProgress(progress)
      })

      if (result.success) {
        // Clear local audio file after successful upload
        clearAudio()
        resetFileInput()
        if (recordedAudio) {
          clearRecording()
        }
      }
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }, [recordId, audioFile, recordedAudio, clearAudio, resetFileInput, clearRecording, uploadAudioMutation])

  // Enhanced file selection handler with auto-upload
  const handleFileSelect = useCallback(async (files: FileList | null) => {
    await originalHandleFileSelect(files)
  }, [originalHandleFileSelect])

  // Enhanced drop handler with auto-upload  
  const handleDrop = useCallback(async (e: React.DragEvent) => {
    await originalHandleDrop(e)
  }, [originalHandleDrop])

  // Calculate derived values with memoization
  const derivedState = useMemo(() => {
    const activeAudioFile = audioFile || recordedAudio
    const hasExistingAudio = Boolean(recordData?.audio_url && recordData?.audio_filename)
    const hasError = showImportError || showRecordingError || uploadAudioMutation.isError || removeAudioMutation.isError
    const errorMessage = importError || recordingError || uploadAudioMutation.error?.message || removeAudioMutation.error?.message
    
    return {
      activeAudioFile,
      hasExistingAudio,
      hasError,
      errorMessage
    }
  }, [
    audioFile, 
    recordedAudio, 
    recordData?.audio_url, 
    recordData?.audio_filename,
    showImportError, 
    showRecordingError, 
    uploadAudioMutation.isError, 
    uploadAudioMutation.error?.message,
    removeAudioMutation.isError,
    removeAudioMutation.error?.message,
    importError,
    recordingError
  ])

  const { activeAudioFile, hasExistingAudio, hasError, errorMessage } = derivedState

  // Auto-upload when audioFile or recordedAudio changes - optimized dependencies
  useEffect(() => {
    const activeFile = audioFile || recordedAudio
    if (activeFile && !isUploading && !hasExistingAudio) {
      uploadAudioFile(activeFile)
    }
  }, [audioFile, recordedAudio, isUploading, hasExistingAudio, uploadAudioFile])

  
  // Retry upload functionality - optimized dependencies
  const handleRetryUpload = useCallback(() => {
    if (activeAudioFile && uploadAudioMutation.isError) {
      uploadAudioMutation.reset()
      uploadAudioFile(activeAudioFile)
    }
  }, [activeAudioFile, uploadAudioMutation, uploadAudioFile])

  const handleClearAudio = () => {
    clearAudio()
    resetFileInput()
  }


  return (
    <Box sx={{ height: '100%' }}>
      <input
        type="file"
        accept="audio/mp3,audio/mpeg,audio/wav,audio/wave,audio/x-wav,audio/m4a,audio/mp4,.mp3,.wav,.m4a"
        onChange={(e) => handleFileSelect(e.target.files)}
        style={{ display: 'none' }}
        ref={fileInputRef}
      />
     
      {/* แบ่ง 2 section แนวตั้ง 50-50 */}
      <Stack spacing={1.25} sx={{ height: '100%' }}>
        {/* Section 1: Upload & Recording (50%) */}
        <Box sx={{ flex: 1, minHeight: '315px' }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.25} sx={{ height: '100%' }}>
            {/* Upload Section */}
            <AudioUploadSection
              audioFile={audioFile}
              hasExistingAudio={hasExistingAudio}
              isDragOver={isDragOver}
              isLoading={isLoading}
              isUploading={isUploading}
              uploadProgress={uploadProgress}
              isUploadError={uploadAudioMutation.isError}
              recordData={recordData}
              onFileInputClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onRetryUpload={handleRetryUpload}
            />

            {/* Recording Section */}
            <AudioRecordingSection
              recordingState={recordingState}
              onStartRecording={startRecording}
              onStopRecording={stopRecording}
              onPauseRecording={pauseRecording}
              onResumeRecording={resumeRecording}
            />
          </Stack>
        </Box>

        {/* Section 2: Audio Controls (50%) */}
        <AudioControlsSection
          activeAudioFile={activeAudioFile}
          hasExistingAudio={hasExistingAudio}
          audioFile={audioFile}
          recordedAudio={recordedAudio}
          isRemoving={removeAudioMutation.isPending}
          recordData={recordData}
          onClearAudio={handleClearAudio}
          onClearRecording={clearRecording}
          onRemoveAudio={handleRemoveAudio}
        />
      </Stack>

      {/* Toast Notifications */}
      <NotificationToasts
        hasError={hasError}
        errorMessage={errorMessage}
        showImportError={showImportError}
        showRecordingError={showRecordingError}
        isUploadSuccess={uploadAudioMutation.isSuccess}
        isUploadPending={isUploading}
        isRemoveSuccess={removeAudioMutation.isSuccess}
        onHideImportError={hideImportError}
        onHideRecordingError={hideRecordingError}
        onResetUploadMutation={() => uploadAudioMutation.reset()}
        onResetRemoveMutation={() => removeAudioMutation.reset()}
      />
      
      {/* Confirmation Modal */}
      <ConfirmReplaceModal
        open={showReplaceModal}
        onConfirm={confirmReplace}
        onCancel={cancelReplace}
      />
    </Box>
  )
}