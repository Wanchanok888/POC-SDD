export interface AudioFile {
  file: File
  name: string
  size: number
  duration?: number
  url: string
}

export interface AudioImportResult {
  success: boolean
  audio?: AudioFile
  error?: string
}

const SUPPORTED_FORMATS = [
  'audio/mp3', 
  'audio/mpeg', 
  'audio/wav', 
  'audio/wave', 
  'audio/x-wav',
  'audio/m4a', 
  'audio/mp4'
]
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB

export class AudioImportService {
  static validateFile(file: File): string | null {
    if (!SUPPORTED_FORMATS.includes(file.type)) {
      return 'รองรับเฉพาะไฟล์ MP3, WAV, M4A เท่านั้น'
    }
    
    if (file.size > MAX_FILE_SIZE) {
      return 'ขนาดไฟล์ต้องไม่เกิน 50MB'
    }
    
    return null
  }

  static async getAudioDuration(file: File): Promise<number> {
    return new Promise((resolve) => {
      const audio = new Audio()
      const url = URL.createObjectURL(file)
      
      audio.addEventListener('loadedmetadata', () => {
        URL.revokeObjectURL(url)
        resolve(audio.duration)
      })
      
      audio.addEventListener('error', () => {
        URL.revokeObjectURL(url)
        resolve(0)
      })
      
      audio.src = url
    })
  }

  static async importAudioFile(file: File): Promise<AudioImportResult> {
    const validationError = this.validateFile(file)
    if (validationError) {
      return { success: false, error: validationError }
    }

    try {
      const duration = await this.getAudioDuration(file)
      const url = URL.createObjectURL(file)

      const audioFile: AudioFile = {
        file,
        name: file.name,
        size: file.size,
        duration,
        url
      }

      return { success: true, audio: audioFile }
    } catch {
      return { 
        success: false, 
        error: 'เกิดข้อผิดพลาดในการโหลดไฟล์เสียง' 
      }
    }
  }

  static revokeAudioUrl(url: string): void {
    URL.revokeObjectURL(url)
  }
}