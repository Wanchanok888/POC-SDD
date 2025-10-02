/**
 * Audio processing utilities
 */

/**
 * Creates a File object from audio blob with proper naming and type
 */
export function createAudioFile(
  blob: Blob, 
  filename: string = 'audio.wav',
  fallbackType: string = 'audio/wav'
): File {
  return new File([blob], filename, {
    type: blob.type || fallbackType
  })
}

/**
 * Validates audio file size and type
 */
export interface AudioValidation {
  isValid: boolean
  error?: string
  warnings?: string[]
}

export function validateAudioFile(
  file: File, 
  maxSizeMB: number = 25,
  allowedTypes: string[] = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/webm']
): AudioValidation {
  const warnings: string[] = []
  
  // Check file size
  const fileSizeMB = file.size / (1024 * 1024)
  if (fileSizeMB > maxSizeMB) {
    return {
      isValid: false,
      error: `File size ${fileSizeMB.toFixed(2)}MB exceeds maximum ${maxSizeMB}MB`
    }
  }

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: `Unsupported file type: ${file.type}. Allowed: ${allowedTypes.join(', ')}`
    }
  }

  // Add warnings for performance
  if (fileSizeMB > 10) {
    warnings.push('Large file size may affect processing time')
  }

  return {
    isValid: true,
    warnings: warnings.length > 0 ? warnings : undefined
  }
}

/**
 * Estimates audio duration from file size (rough approximation)
 */
export function estimateAudioDuration(fileSize: number, bitRate: number = 128000): number {
  // bitRate in bits per second, fileSize in bytes
  return (fileSize * 8) / bitRate // duration in seconds
}

/**
 * Formats audio duration to human readable format
 */
export function formatAudioDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = Math.floor(seconds % 60)

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }
  
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

/**
 * Chunks audio blob for processing large files
 */
export async function chunkAudioBlob(
  audioBlob: Blob, 
  chunkDurationMs: number = 120000 // 2 minutes
): Promise<Blob[]> {
  const estimatedDuration = estimateAudioDuration(audioBlob.size)
  
  // If file is smaller than chunk duration, return as single chunk
  if (estimatedDuration <= chunkDurationMs / 1000) {
    return [audioBlob]
  }

  // For larger files, split based on size estimation
  const chunks: Blob[] = []
  const chunkSize = Math.floor(audioBlob.size * (chunkDurationMs / 1000) / estimatedDuration)
  
  for (let start = 0; start < audioBlob.size; start += chunkSize) {
    const end = Math.min(start + chunkSize, audioBlob.size)
    const chunk = audioBlob.slice(start, end, audioBlob.type)
    chunks.push(chunk)
  }
  
  return chunks
}