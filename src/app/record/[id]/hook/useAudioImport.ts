'use client'

import { useState, useCallback } from 'react'
import { AudioImportService, AudioFile, AudioImportResult } from '@/services/audioImport'

export interface UseAudioImportReturn {
  isDragOver: boolean
  isLoading: boolean
  audioFile: AudioFile | null
  error: string | null
  showError: boolean
  handleFileSelect: (files: FileList | null) => Promise<void>
  handleDrop: (e: React.DragEvent) => Promise<void>
  handleDragOver: (e: React.DragEvent) => void
  handleDragLeave: () => void
  clearAudio: () => void
  openFileDialog: () => void
  hideError: () => void
  resetFileInput: () => void
}

export function useAudioImport(fileInputRef?: React.RefObject<HTMLInputElement>): UseAudioImportReturn {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [audioFile, setAudioFile] = useState<AudioFile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showError, setShowError] = useState(false)

  const handleFileImport = useCallback(async (file: File) => {
    setIsLoading(true)
    setError(null)
    setShowError(false)

    const result: AudioImportResult = await AudioImportService.importAudioFile(file)
    
    if (result.success && result.audio) {
      if (audioFile) {
        AudioImportService.revokeAudioUrl(audioFile.url)
      }
      setAudioFile(result.audio)
    } else {
      setError(result.error || 'เกิดข้อผิดพลาดในการโหลดไฟล์')
      setShowError(true)
    }

    setIsLoading(false)
  }, [audioFile])

  const handleFileSelect = useCallback(async (files: FileList | null) => {
    if (files && files.length > 0) {
      await handleFileImport(files[0])
    }
  }, [handleFileImport])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      await handleFileImport(files[0])
    }
  }, [handleFileImport])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false)
  }, [])

  const clearAudio = useCallback(() => {
    if (audioFile) {
      AudioImportService.revokeAudioUrl(audioFile.url)
      setAudioFile(null)
    }
    setError(null)
    setShowError(false)
  }, [audioFile])

  const openFileDialog = useCallback(() => {
    fileInputRef?.current?.click()
  }, [fileInputRef])

  const hideError = useCallback(() => {
    setShowError(false)
  }, [])

  const resetFileInput = useCallback(() => {
    if (fileInputRef?.current) {
      fileInputRef.current.value = ''
    }
  }, [fileInputRef])

  return {
    isDragOver,
    isLoading,
    audioFile,
    error,
    showError,
    handleFileSelect,
    handleDrop,
    handleDragOver,
    handleDragLeave,
    clearAudio,
    openFileDialog,
    hideError,
    resetFileInput
  }
}