/**
 * Error handling utilities
 */

export interface ErrorInfo {
  message: string
  code?: string
  cause?: string
  details?: unknown
  timestamp: Date
}

export class AppError extends Error {
  public readonly code: string
  public readonly cause?: string
  public readonly details?: unknown
  public readonly timestamp: Date

  constructor(
    message: string,
    code: string = 'UNKNOWN_ERROR',
    cause?: string,
    details?: unknown
  ) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.cause = cause
    this.details = details
    this.timestamp = new Date()

    // Maintain proper stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError)
    }
  }

  toJSON(): ErrorInfo {
    return {
      message: this.message,
      code: this.code,
      cause: this.cause,
      details: this.details,
      timestamp: this.timestamp
    }
  }
}

/**
 * Error categories for better handling
 */
export const ERROR_CODES = {
  // Network errors
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  CONNECTION_ERROR: 'CONNECTION_ERROR',

  // API errors
  API_ERROR: 'API_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',

  // File errors
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  FILE_CORRUPT: 'FILE_CORRUPT',

  // Audio processing errors
  AUDIO_PROCESSING_ERROR: 'AUDIO_PROCESSING_ERROR',
  TRANSCRIPTION_ERROR: 'TRANSCRIPTION_ERROR',
  MICROPHONE_ERROR: 'MICROPHONE_ERROR',

  // Database errors
  DATABASE_ERROR: 'DATABASE_ERROR',
  RECORD_NOT_FOUND: 'RECORD_NOT_FOUND',
  UPDATE_FAILED: 'UPDATE_FAILED',

  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  INVALID_FORMAT: 'INVALID_FORMAT',

  // General errors
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  CONFIGURATION_ERROR: 'CONFIGURATION_ERROR',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
} as const

export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES]

/**
 * Creates a standardized error from various error types
 */
export function normalizeError(error: unknown, fallbackMessage: string = 'An error occurred'): AppError {
  if (error instanceof AppError) {
    return error
  }

  if (error instanceof Error) {
    // Check for specific error types
    if (error.name === 'AbortError') {
      return new AppError('Operation was cancelled', ERROR_CODES.NETWORK_ERROR, 'Request aborted')
    }

    if (error.name === 'TimeoutError' || error.message.includes('timeout')) {
      return new AppError('Operation timed out', ERROR_CODES.TIMEOUT_ERROR, error.message)
    }

    if (error.name === 'NetworkError' || error.message.includes('network')) {
      return new AppError('Network error occurred', ERROR_CODES.NETWORK_ERROR, error.message)
    }

    if (error.name === 'NotAllowedError') {
      return new AppError('Permission denied', ERROR_CODES.PERMISSION_DENIED, error.message)
    }

    // Generic error
    return new AppError(error.message || fallbackMessage, ERROR_CODES.UNKNOWN_ERROR, error.name)
  }

  // String error
  if (typeof error === 'string') {
    return new AppError(error, ERROR_CODES.UNKNOWN_ERROR)
  }

  // Unknown error type
  return new AppError(fallbackMessage, ERROR_CODES.UNKNOWN_ERROR, undefined, error)
}

/**
 * Logs error with structured format
 */
export function logError(error: AppError, context?: string): void {
  const logData = {
    timestamp: error.timestamp,
    message: error.message,
    code: error.code,
    cause: error.cause,
    context,
    stack: error.stack,
    details: error.details
  }

  console.error('🚨 Application Error:', logData)

  // In production, you might want to send to logging service
  // if (process.env.NODE_ENV === 'production') {
  //   sendToLoggingService(logData)
  // }
}

/**
 * Handles async operations with error wrapping
 */
export async function safeAsync<T>(
  operation: () => Promise<T>,
  context?: string,
  fallbackMessage?: string
): Promise<T> {
  try {
    return await operation()
  } catch (error) {
    const appError = normalizeError(error, fallbackMessage)
    logError(appError, context)
    throw appError
  }
}

/**
 * Error boundary helper for React components
 */
export interface ErrorBoundaryState {
  hasError: boolean
  error?: AppError
}

export function getErrorBoundaryState(error: Error): ErrorBoundaryState {
  const appError = normalizeError(error)
  logError(appError, 'ErrorBoundary')
  
  return {
    hasError: true,
    error: appError
  }
}

/**
 * User-friendly error messages
 */
export const USER_ERROR_MESSAGES: Record<ErrorCode, string> = {
  [ERROR_CODES.NETWORK_ERROR]: 'เกิดข้อผิดพลาดเครือข่าย กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต',
  [ERROR_CODES.TIMEOUT_ERROR]: 'การร้องขอใช้เวลานานเกินไป กรุณาลองใหม่อีกครั้ง',
  [ERROR_CODES.CONNECTION_ERROR]: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้',
  
  [ERROR_CODES.API_ERROR]: 'เกิดข้อผิดพลาดจาก API',
  [ERROR_CODES.AUTHENTICATION_ERROR]: 'กรุณาเข้าสู่ระบบใหม่',
  [ERROR_CODES.AUTHORIZATION_ERROR]: 'คุณไม่มีสิทธิ์ในการดำเนินการนี้',
  [ERROR_CODES.RATE_LIMIT_ERROR]: 'คุณใช้งานบ่อยเกินไป กรุณารอสักครู่',
  
  [ERROR_CODES.FILE_TOO_LARGE]: 'ไฟล์มีขนาดใหญ่เกินไป',
  [ERROR_CODES.INVALID_FILE_TYPE]: 'รูปแบบไฟล์ไม่ถูกต้อง',
  [ERROR_CODES.FILE_CORRUPT]: 'ไฟล์เสียหาย กรุณาลองไฟล์อื่น',
  
  [ERROR_CODES.AUDIO_PROCESSING_ERROR]: 'เกิดข้อผิดพลาดในการประมวลผลเสียง',
  [ERROR_CODES.TRANSCRIPTION_ERROR]: 'ไม่สามารถแปลงเสียงเป็นข้อความได้',
  [ERROR_CODES.MICROPHONE_ERROR]: 'ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาตรวจสอบการตั้งค่า',
  
  [ERROR_CODES.DATABASE_ERROR]: 'เกิดข้อผิดพลาดในฐานข้อมูล',
  [ERROR_CODES.RECORD_NOT_FOUND]: 'ไม่พบข้อมูลที่ต้องการ',
  [ERROR_CODES.UPDATE_FAILED]: 'ไม่สามารถอัปเดตข้อมูลได้',
  
  [ERROR_CODES.VALIDATION_ERROR]: 'ข้อมูลไม่ถูกต้อง',
  [ERROR_CODES.MISSING_REQUIRED_FIELD]: 'กรุณากรอกข้อมูลที่จำเป็น',
  [ERROR_CODES.INVALID_FORMAT]: 'รูปแบบข้อมูลไม่ถูกต้อง',
  
  [ERROR_CODES.UNKNOWN_ERROR]: 'เกิดข้อผิดพลาดที่ไม่คาดคิด',
  [ERROR_CODES.CONFIGURATION_ERROR]: 'การตั้งค่าระบบไม่ถูกต้อง',
  [ERROR_CODES.PERMISSION_DENIED]: 'ไม่ได้รับอนุญาตให้ดำเนินการนี้',
}

/**
 * Gets user-friendly error message
 */
export function getUserErrorMessage(error: AppError): string {
  return USER_ERROR_MESSAGES[error.code as ErrorCode] || error.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด'
}