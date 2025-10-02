import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AudioFilesAPI, AudioMetadata, UploadAudioResult } from '@/api/audioFiles'

/**
 * Hook for uploading audio files
 */
export function useUploadAudioFile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ 
      recordId, 
      file, 
      metadata,
      onProgress 
    }: { 
      recordId: string
      file: File
      metadata: AudioMetadata
      onProgress?: (progress: number) => void
    }): Promise<UploadAudioResult> => {
      return AudioFilesAPI.uploadAudioFile(recordId, file, metadata, onProgress)
    },
    onSuccess: (data, variables) => {
      if (data.success) {
        // Invalidate and refetch record data
        queryClient.invalidateQueries({ 
          queryKey: ['record', variables.recordId] 
        })
        queryClient.invalidateQueries({ 
          queryKey: ['records'] 
        })
      }
    },
    onError: (error) => {
      console.error('Upload audio file error:', error)
    }
  })
}

/**
 * Hook for deleting audio files
 */
export function useDeleteAudioFile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ filePath }: { filePath: string }) => {
      return AudioFilesAPI.deleteAudioFile(filePath)
    },
    onSuccess: () => {
      // Invalidate all record queries since we don't know which record was affected
      queryClient.invalidateQueries({ 
        queryKey: ['records'] 
      })
    },
    onError: (error) => {
      console.error('Delete audio file error:', error)
    }
  })
}

/**
 * Hook for removing audio from a record
 */
export function useRemoveAudioFromRecord() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ 
      recordId, 
      audioPath 
    }: { 
      recordId: string
      audioPath?: string
    }) => {
      return AudioFilesAPI.removeAudioFromRecord(recordId, audioPath)
    },
    onSuccess: (data, variables) => {
      if (data.success) {
        // Invalidate and refetch record data
        queryClient.invalidateQueries({ 
          queryKey: ['record', variables.recordId] 
        })
        queryClient.invalidateQueries({ 
          queryKey: ['records'] 
        })
      }
    },
    onError: (error) => {
      console.error('Remove audio from record error:', error)
    }
  })
}

/**
 * Hook for getting signed URL for audio file
 */
export function useGetAudioFileUrl() {
  return useMutation({
    mutationFn: async ({ 
      filePath, 
      expiresIn 
    }: { 
      filePath: string
      expiresIn?: number 
    }) => {
      return AudioFilesAPI.getAudioFileUrl(filePath, expiresIn)
    },
    onError: (error) => {
      console.error('Get audio file URL error:', error)
    }
  })
}