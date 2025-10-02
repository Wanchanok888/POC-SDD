// Audio file upload constants
export const AUDIO_CONFIG = {
  BUCKET_NAME: 'audio-files',
  MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
  ALLOWED_MIME_TYPES: [
    'audio/mp3',
    'audio/mpeg',
    'audio/wav',
    'audio/wave',
    'audio/x-wav',
    'audio/ogg',
    'audio/webm',
    'audio/mp4',
    'audio/m4a',
    'audio/aac'
  ],
  ALLOWED_EXTENSIONS: ['mp3', 'wav', 'ogg', 'webm', 'mp4', 'm4a', 'aac'],
  UPLOAD_TIMEOUT: 5 * 60 * 1000, // 5 minutes
  PROGRESS_RESERVE_PERCENT: 20, // Reserve 20% progress for DB update
  SIGNED_URL_EXPIRES: 3600 // 1 hour
} as const

// Error messages
export const AUDIO_ERROR_MESSAGES = {
  INVALID_FILE_TYPE: 'ประเภทไฟล์ไม่ได้รับอนุญาต กรุณาเลือกไฟล์เสียง (MP3, WAV, OGG, etc.)',
  FILE_TOO_LARGE: `ไฟล์มีขนาดใหญ่เกินไป (สูงสุด ${AUDIO_CONFIG.MAX_FILE_SIZE / 1024 / 1024}MB)`,
  UPLOAD_FAILED: 'การอัปโหลดล้มเหลว',
  NETWORK_ERROR: 'เกิดข้อผิดพลาดเครือข่าย',
  INVALID_RESPONSE: 'รูปแบบการตอบกลับไม่ถูกต้อง',
  URL_GENERATION_FAILED: 'ไม่สามารถสร้าง URL สำหรับไฟล์ได้',
  RECORD_UPDATE_FAILED: 'การอัปเดตข้อมูลล้มเหลว',
  DELETE_FAILED: 'การลบไฟล์ล้มเหลว',
  SIGNED_URL_FAILED: 'การสร้าง URL ล้มเหลว',
  UNEXPECTED_ERROR: 'เกิดข้อผิดพลาดที่ไม่คาดคิด'
} as const

// Voice recording settings for real-time recording
export const VOICE_RECORDING_CONFIG = {
  // Recording settings
  SAMPLE_RATE: 44100, // High quality for general recording
  CHANNELS: 1, // Mono
  BIT_DEPTH: 16,
  
  // Supported formats for recording
  PREFERRED_MIME_TYPE: 'audio/webm;codecs=opus',
  FALLBACK_MIME_TYPES: [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/wav'
  ],
  
  // Recording constraints
  MAX_RECORDING_DURATION: 10 * 60 * 1000, // 10 minutes
  MIN_RECORDING_DURATION: 1000, // 1 second
  CHUNK_SIZE: 1024, // Audio chunk size for processing
  
  // Audio level detection
  AUDIO_CONTEXT_SAMPLE_RATE: 44100,
  FFT_SIZE: 256,
  SMOOTHING_TIME_CONSTANT: 0.8,
  MIN_DECIBELS: -90,
  MAX_DECIBELS: -10,
  
  // Voice activity detection
  SILENCE_THRESHOLD: -50, // dB
  SPEECH_THRESHOLD: -30, // dB  
  SILENCE_DURATION_TO_STOP: 3000, // 3 seconds of silence to auto-stop
  
  // UI update intervals
  AUDIO_LEVEL_UPDATE_INTERVAL: 50, // 50ms for smooth animation
  TIMER_UPDATE_INTERVAL: 100, // 100ms for timer display
} as const

// Chat-specific voice recording settings
export const CHAT_VOICE_RECORDING_CONFIG = {
  // Optimized for chat (shorter recordings, faster processing)
  MAX_RECORDING_DURATION: 5 * 60 * 1000, // 5 minutes for chat
  PREFERRED_MIME_TYPE: 'audio/wav', // Better for Whisper API
  SAMPLE_RATE: 16000, // Whisper recommended sample rate
  
  // Auto-stop settings for chat
  SILENCE_DURATION_TO_STOP: 2000, // 2 seconds for chat (more responsive)
  SPEECH_END_THRESHOLD: -35, // dB - when user stops speaking
  
  // Processing settings
  NOISE_REDUCTION: true,
  AUTO_GAIN_CONTROL: true,
  ECHO_CANCELLATION: true,
  
  // File handling
  TEMP_FILE_PREFIX: 'chat_voice_',
  TEMP_FILE_EXTENSION: '.wav',
  MAX_TEMP_FILES: 5, // Keep max 5 temp recordings
} as const

// Recording state constants
export const RECORDING_STATES = {
  IDLE: 'idle',
  PREPARING: 'preparing',
  RECORDING: 'recording',
  STOPPING: 'stopping',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  ERROR: 'error',
} as const

// Voice recording error messages
export const VOICE_RECORDING_ERROR_MESSAGES = {
  MICROPHONE_ACCESS_DENIED: 'ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตการใช้งาน',
  MICROPHONE_NOT_FOUND: 'ไม่พบไมโครโฟน',
  RECORDING_FAILED: 'การบันทึกเสียงล้มเหลว',
  RECORDING_TOO_SHORT: `การบันทึกสั้นเกินไป (ขั้นต่ำ ${VOICE_RECORDING_CONFIG.MIN_RECORDING_DURATION / 1000} วินาที)`,
  RECORDING_TOO_LONG: `การบันทึกยาวเกินไป (สูงสุด ${VOICE_RECORDING_CONFIG.MAX_RECORDING_DURATION / 1000 / 60} นาที)`,
  UNSUPPORTED_BROWSER: 'เบราว์เซอร์ไม่รองรับการบันทึกเสียง',
  PROCESSING_FAILED: 'การประมวลผลเสียงล้มเหลว',
  FILE_CONVERSION_FAILED: 'การแปลงไฟล์เสียงล้มเหลว',
  UPLOAD_FAILED: 'การอัปโหลดเสียงล้มเหลว',
  NETWORK_ERROR: 'เกิดข้อผิดพลาดเครือข่าย',
  UNEXPECTED_ERROR: 'เกิดข้อผิดพลาดที่ไม่คาดคิด',
} as const

// Voice recording success messages  
export const VOICE_RECORDING_SUCCESS_MESSAGES = {
  RECORDING_STARTED: 'เริ่มบันทึกเสียงแล้ว',
  RECORDING_STOPPED: 'หยุดบันทึกเสียงแล้ว',
  RECORDING_COMPLETED: 'บันทึกเสียงสำเร็จ',
  PROCESSING_COMPLETED: 'ประมวลผลเสียงสำเร็จ',
} as const

// Success messages
export const AUDIO_SUCCESS_MESSAGES = {
  UPLOAD_SUCCESS: 'อัปโหลดไฟล์เสียงสำเร็จ',
  DELETE_SUCCESS: 'ลบไฟล์เสียงสำเร็จ'
} as const