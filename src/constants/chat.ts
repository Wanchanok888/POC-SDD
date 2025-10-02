// OpenAI Chat Configuration
export const CHAT_CONFIG = {
  // Model configurations
  MODELS: {
    GPT_4_MINI: "gpt-4o-mini",
    GPT_35_TURBO: "gpt-3.5-turbo",
  },

  // Default model settings
  DEFAULT_MODEL: "gpt-4o-mini",
  DEFAULT_TEMPERATURE: 0.7,
  DEFAULT_MAX_TOKENS: 1000,

  // Token limits
  TOKEN_LIMITS: {
    "gpt-4o-mini": 128000,
    "gpt-3.5-turbo": 4096,
  },

  // Pricing per 1K tokens (in USD)
  PRICING: {
    "gpt-4o-mini": { input: 0.00015, output: 0.0006 },
    "gpt-3.5-turbo": { input: 0.0015, output: 0.002 },
  },

  // Rate limiting
  RATE_LIMITS: {
    MESSAGES_PER_MINUTE: 20,
    MESSAGES_PER_HOUR: 100,
    TOKENS_PER_MINUTE: 40000,
  },

  // Chat session settings
  MAX_MESSAGES_PER_SESSION: 50,
  CONTEXT_WINDOW_SIZE: 10, // Keep last 10 messages for context

  // API timeouts
  REQUEST_TIMEOUT: 300000, // 5 minutes for long audio transcription
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
} as const;

// Chat message types
export const MESSAGE_TYPES = {
  USER: "user",
  ASSISTANT: "assistant",
  SYSTEM: "system",
} as const;

// Chat message status
export const MESSAGE_STATUS = {
  PENDING: "pending",
  SENDING: "sending",
  SENT: "sent",
  DELIVERED: "delivered",
  FAILED: "failed",
  RETRYING: "retrying",
} as const;

// System prompts
export const SYSTEM_PROMPTS = {
  DEFAULT: `คุณเป็นผู้ช่วยอัจฉริยะที่ช่วยวิเคราะห์และตอบคำถามเกี่ยวกับเนื้อหาจากการบันทึกเสียง 
คุณจะได้รับบริบทจาก transcript และควรตอบอย่างเป็นธรรมชาติและเป็นประโยชน์ 
ตอบเป็นภาษาไทยเว้นแต่จะถูกถามเป็นภาษาอื่น`,

  SUMMARY_GENERATOR: `กรุณาวิเคราะห์และสรุปเนื้อหาต่อไปนี้ แล้วแนะนำคำถามที่น่าสนใจ 3 ข้อ:

กรุณาตอบเป็น JSON ที่ valid เท่านั้น ไม่ต้องมีข้อความอื่นใด แค่ JSON object เดียว ตามตัวอย่างนี้:
{
  "summary": "บทสรุปเนื้อหาโดยย่อในย่อหน้าเดียว ประมาณ 2-3 ประโยค",
  "suggested_questions": [
    {
      "question": "คำถามที่เกี่ยวกับการสรุปเนื้อหา",
      "category": "summary",
      "order": 1
    },
    {
      "question": "คำถามที่เกี่ยวกับการวิเคราะห์",
      "category": "analysis", 
      "order": 2
    },
    {
      "question": "คำถามที่ต้องการรายละเอียดเพิ่มเติม",
      "category": "details",
      "order": 3
    }
  ]
}

หมวดหมู่คำถาม:
- summary: คำถามเกี่ยวกับการสรุปเนื้อหา
- analysis: คำถามเกี่ยวกับการวิเคราะห์หรือความคิดเห็น
- details: คำถามที่ต้องการรายละเอียดเพิ่มเติม
- related: คำถามเกี่ยวกับเรื่องที่เกี่ยวข้อง`,
} as const;

// Error messages (Thai)
export const CHAT_ERROR_MESSAGES = {
  API_KEY_MISSING: "ไม่พบ API Key ของ OpenAI",
  API_REQUEST_FAILED: "การเรียก OpenAI API ล้มเหลว",
  INVALID_MODEL: "โมเดลที่เลือกไม่ถูกต้อง",
  TOKEN_LIMIT_EXCEEDED: "ข้อความยาวเกินขีดจำกัด",
  RATE_LIMIT_EXCEEDED: "เรียกใช้ API บ่อยเกินไป กรุณารอสักครู่",
  NETWORK_ERROR: "เกิดข้อผิดพลาดเครือข่าย",
  TIMEOUT_ERROR: "การร้องขอใช้เวลานานเกินไป",
  INVALID_RESPONSE: "รูปแบบการตอบกลับไม่ถูกต้อง",
  MESSAGE_TOO_LONG: "ข้อความยาวเกินไป",
  SESSION_EXPIRED: "เซสชั่นหมดอายุ",
  CONTEXT_TOO_LARGE: "บริบทการสนทนามีขนาดใหญ่เกินไป",
  UNEXPECTED_ERROR: "เกิดข้อผิดพลาดที่ไม่คาดคิด",
} as const;

// Success messages (Thai)
export const CHAT_SUCCESS_MESSAGES = {
  MESSAGE_SENT: "ส่งข้อความสำเร็จ",
  CHAT_CLEARED: "ลบประวัติการสนทนาแล้ว",
  SESSION_STARTED: "เริ่มการสนทนาใหม่",
  SUMMARY_GENERATED: "สร้างบทสรุปสำเร็จ",
} as const;

// UI text constants
export const CHAT_UI_TEXT = {
  PLACEHOLDER: "พิมพ์ข้อความหรือกดไมค์เพื่อพูด...",
  SEND_BUTTON: "ส่ง",
  CLEAR_BUTTON: "ลบประวัติ",
  VOICE_BUTTON: "พูด",
  LOADING: "กำลังประมวลผล...",
  TYPING: "AI กำลังตอบ...",
  NO_MESSAGES: "ยังไม่มีการสนทนา เริ่มพิมพ์ข้อความเพื่อสนทนากับ AI",
  INITIAL_SUMMARY_TITLE: "สรุปเนื้อหา",
  SUGGESTED_QUESTIONS_TITLE: "คำถามแนะนำ",
  TOKEN_COUNT: "โทเค็น",
  RESPONSE_TIME: "เวลาตอบ",
  AUDIO_INPUT_INDICATOR: "จากเสียง",
} as const;

// Voice input settings for chat
export const CHAT_VOICE_CONFIG = {
  MAX_RECORDING_TIME: 300000, // 5 minutes in milliseconds
  SAMPLE_RATE: 16000, // 16kHz for Whisper
  CHANNELS: 1, // Mono
  BIT_DEPTH: 16,
  MIME_TYPE: "audio/wav",

  // Whisper API settings
  WHISPER_MODEL: "whisper-1",
  WHISPER_LANGUAGE: "th", // Thai
  WHISPER_TEMPERATURE: 0.0,
  WHISPER_MAX_FILE_SIZE: 25 * 1024 * 1024, // 25MB limit for Whisper

  // Voice activity detection
  SILENCE_THRESHOLD: -50, // dB
  SILENCE_DURATION: 3000, // 3 seconds

  // UI settings
  RECORDING_ANIMATION_INTERVAL: 100, // ms
  RECORDING_COLOR: "#ff4444",
  IDLE_COLOR: "#666666",
} as const;

// Chat UI styling constants
export const CHAT_STYLES = {
  // Message bubbles
  USER_BUBBLE_COLOR: "#007AFF",
  ASSISTANT_BUBBLE_COLOR: "#F2F2F2",
  USER_TEXT_COLOR: "#FFFFFF",
  ASSISTANT_TEXT_COLOR: "#000000",

  // Message timing
  TYPING_ANIMATION_SPEED: 100, // ms per dot
  MESSAGE_FADE_IN_DURATION: 300, // ms
  MESSAGE_SLIDE_IN_DURATION: 200, // ms

  // Voice recording UI
  RECORDING_PULSE_DURATION: 1000, // ms
  RECORDING_SCALE_FACTOR: 1.2,

  // Loading states
  SKELETON_ANIMATION_DURATION: 1500, // ms
  LOADING_DOT_COUNT: 3,
  LOADING_DOT_DELAY: 200, // ms between dots

  // Chat input
  INPUT_MIN_HEIGHT: "40px",
  INPUT_MAX_HEIGHT: "120px",
  INPUT_BORDER_RADIUS: "20px",

  // Suggested questions
  QUESTION_CARD_BORDER_RADIUS: "12px",
  QUESTION_HOVER_SCALE: 1.02,
  QUESTION_ANIMATION_DURATION: 200, // ms
} as const;
