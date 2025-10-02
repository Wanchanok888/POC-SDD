import { supabase } from '@/lib/supabase'
import { AUDIO_CONFIG, AUDIO_ERROR_MESSAGES } from '@/constants/audio'

export interface UploadAudioResult {
  success: boolean
  audioUrl?: string
  audioPath?: string
  error?: string
}

export interface AudioMetadata {
  filename: string
  size: number
  duration: number
  type: string
  recordingMethod?: string
  recordingDevice?: string
  recordingQuality?: string
}

export class AudioFilesAPI {
  private static BUCKET_NAME = AUDIO_CONFIG.BUCKET_NAME

  /**
   * Validate file type and size
   */
  private static validateFile(file: File): { valid: boolean; error?: string } {
    // Check file size
    if (file.size > AUDIO_CONFIG.MAX_FILE_SIZE) {
      return { valid: false, error: AUDIO_ERROR_MESSAGES.FILE_TOO_LARGE }
    }

    // Check MIME type
    const allowedTypes = AUDIO_CONFIG.ALLOWED_MIME_TYPES as readonly string[]
    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: AUDIO_ERROR_MESSAGES.INVALID_FILE_TYPE }
    }

    // Check file extension as fallback
    const extension = file.name.split('.').pop()?.toLowerCase()
    const allowedExtensions = AUDIO_CONFIG.ALLOWED_EXTENSIONS as readonly string[]
    if (!extension || !allowedExtensions.includes(extension)) {
      return { valid: false, error: AUDIO_ERROR_MESSAGES.INVALID_FILE_TYPE }
    }

    return { valid: true }
  }

  /**
   * Upload file with XMLHttpRequest for progress tracking
   */
  private static async uploadWithProgress(
    fileName: string, 
    file: File, 
    onProgress: (progress: number) => void
  ): Promise<{ data: unknown; error: unknown }> {
    return new Promise((resolve) => {
      const formData = new FormData()
      formData.append('', file, fileName)
      formData.append('cacheControl', '3600')

      const xhr = new XMLHttpRequest()

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * (100 - AUDIO_CONFIG.PROGRESS_RESERVE_PERCENT))
          onProgress(progress)
        }
      }

      xhr.onload = () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText)
            resolve({ data: response, error: null })
          } catch {
            resolve({ data: null, error: { message: AUDIO_ERROR_MESSAGES.INVALID_RESPONSE } })
          }
        } else {
          try {
            const error = JSON.parse(xhr.responseText)
            // Provide more specific error message for MIME type issues
            if (error.message?.includes('mime type') && error.message?.includes('not supported')) {
              resolve({ data: null, error: { message: 'รูปแบบไฟล์เสียงไม่ได้รับการสนับสนุน กรุณาลองใหม่อีกครั้ง' } })
            } else {
              resolve({ data: null, error })
            }
          } catch {
            resolve({ data: null, error: { message: `HTTP ${xhr.status}` } })
          }
        }
      }

      xhr.onerror = () => {
        resolve({ data: null, error: { message: AUDIO_ERROR_MESSAGES.NETWORK_ERROR } })
      }

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      
      xhr.open('POST', `${supabaseUrl}/storage/v1/object/${this.BUCKET_NAME}/${fileName}`)
      xhr.setRequestHeader('Authorization', `Bearer ${supabaseKey}`)
      xhr.setRequestHeader('apikey', supabaseKey!)
      xhr.setRequestHeader('x-upsert', 'false')
      
      xhr.send(formData)
    })
  }

  /**
   * Upload audio file to Supabase Storage and update record
   */
  static async uploadAudioFile(
    recordId: string, 
    file: File, 
    metadata: AudioMetadata,
    onProgress?: (progress: number) => void
  ): Promise<UploadAudioResult> {
    try {
      // Validate file first
      const validation = this.validateFile(file)
      if (!validation.valid) {
        return { success: false, error: validation.error }
      }
      const fileExt = file.name.split('.').pop()
      const fileName = `${recordId}/audio_${Date.now()}.${fileExt}`
      
      // Upload file to Supabase Storage with progress tracking
      let uploadError: unknown
      
      
      if (onProgress) {
        // Use XMLHttpRequest for progress tracking
        const result = await this.uploadWithProgress(fileName, file, onProgress)
        uploadError = result.error
      } else {
        // Use regular supabase client
        const result = await supabase.storage
          .from(this.BUCKET_NAME)
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
          })
        uploadError = result.error
      }

      if (uploadError) {
        const errorMessage = uploadError && typeof uploadError === 'object' && 'message' in uploadError 
          ? (uploadError as { message: string }).message 
          : 'Unknown upload error'
        return { 
          success: false, 
          error: `${AUDIO_ERROR_MESSAGES.UPLOAD_FAILED}: ${errorMessage}` 
        }
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(this.BUCKET_NAME)
        .getPublicUrl(fileName)

      if (!urlData.publicUrl) {
        return { 
          success: false, 
          error: AUDIO_ERROR_MESSAGES.URL_GENERATION_FAILED 
        }
      }

      if (onProgress) {
        onProgress(90)
      }

      // Update record with audio metadata
      const { error: updateError } = await supabase
        .from('records')
        .update({
          audio_url: urlData.publicUrl,
          audio_filename: metadata.filename,
          audio_duration: metadata.duration, // Keep as decimal for accuracy
          audio_size: metadata.size,
          audio_type: metadata.type,
          recording_method: metadata.recordingMethod || null,
          recording_device: metadata.recordingDevice || null,
          recording_quality: metadata.recordingQuality || null,
          processing_status: 'completed',
          processing_progress: 100,
          updated_at: new Date().toISOString()
        })
        .eq('id', recordId)

      if (onProgress) {
        onProgress(100)
      }

      if (updateError) {
        // Try to clean up uploaded file
        await this.deleteAudioFile(fileName)
        return { 
          success: false, 
          error: `${AUDIO_ERROR_MESSAGES.RECORD_UPDATE_FAILED}: ${updateError.message}` 
        }
      }

      return { 
        success: true, 
        audioUrl: urlData.publicUrl,
        audioPath: fileName 
      }

    } catch {
      return { 
        success: false, 
        error: AUDIO_ERROR_MESSAGES.UNEXPECTED_ERROR 
      }
    }
  }

  /**
   * Delete audio file from storage
   */
  static async deleteAudioFile(filePath: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .remove([filePath])

      if (error) {
        return { 
          success: false, 
          error: `${AUDIO_ERROR_MESSAGES.DELETE_FAILED}: ${error.message}` 
        }
      }

      return { success: true }

    } catch {
      return { 
        success: false, 
        error: 'เกิดข้อผิดพลาดที่ไม่คาดคิด' 
      }
    }
  }

  /**
   * Get signed URL for private audio file
   */
  static async getAudioFileUrl(filePath: string, expiresIn: number = AUDIO_CONFIG.SIGNED_URL_EXPIRES): Promise<{ url?: string; error?: string }> {
    try {
      const { data, error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .createSignedUrl(filePath, expiresIn)

      if (error) {
        return { error: `${AUDIO_ERROR_MESSAGES.SIGNED_URL_FAILED}: ${error.message}` }
      }

      return { url: data.signedUrl }

    } catch {
      return { error: AUDIO_ERROR_MESSAGES.UNEXPECTED_ERROR }
    }
  }

  /**
   * Remove audio from record (clear audio metadata)
   */
  static async removeAudioFromRecord(recordId: string, audioPath?: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Delete file from storage if path provided
      if (audioPath) {
        await this.deleteAudioFile(audioPath)
      }

      // Clear audio metadata from record
      const { error } = await supabase
        .from('records')
        .update({
          audio_url: null,
          audio_filename: null,
          audio_duration: null,
          audio_size: null,
          audio_type: null,
          transcript: null,
          transcript_confidence: null,
          transcript_language: null,
          summary: null,
          keywords: null,
          topics: null,
          processing_status: null,
          processing_progress: null,
          processing_error: null,
          recording_method: null,
          recording_device: null,
          recording_quality: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', recordId)

      if (error) {
        return { 
          success: false, 
          error: `${AUDIO_ERROR_MESSAGES.RECORD_UPDATE_FAILED}: ${error.message}` 
        }
      }

      return { success: true }

    } catch {
      return { 
        success: false, 
        error: AUDIO_ERROR_MESSAGES.UNEXPECTED_ERROR 
      }
    }
  }
}