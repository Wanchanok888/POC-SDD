/**
 * API utilities for consistent error handling and retry logic
 */

export interface RetryOptions {
  maxRetries: number
  timeoutMs: number
  retryDelay: number
  backoffMultiplier?: number
}

/**
 * Retry utility with timeout and exponential backoff
 */
export async function retryWithTimeout<T>(
  operation: () => Promise<T>,
  options: RetryOptions
): Promise<T> {
  const { maxRetries, timeoutMs, retryDelay, backoffMultiplier = 1.5 } = options
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await Promise.race([
        operation(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`Request timeout after ${timeoutMs}ms`)), timeoutMs)
        )
      ])
    } catch (error) {
      if (attempt === maxRetries) {
        throw new Error(`Operation failed after ${maxRetries} attempts: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
      
      // Wait before retry with exponential backoff
      const delay = retryDelay * Math.pow(backoffMultiplier, attempt - 1)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  throw new Error('Max retries exceeded')
}

/**
 * Standard API error handler
 */
export interface ApiError {
  message: string
  status?: number
  code?: string
  details?: unknown
}

export function createApiError(
  message: string,
  status?: number,
  code?: string,
  details?: unknown
): ApiError {
  return { message, status, code, details }
}

/**
 * Database update utility with validation
 */
export interface DatabaseUpdateResult<T> {
  success: boolean
  data?: T[]
  error?: string
}

export async function safeDatabaseUpdate<T>(
  updateOperation: () => Promise<{ data: T[] | null; error: unknown }>,
  entityName: string = 'record'
): Promise<DatabaseUpdateResult<T>> {
  try {
    const { data, error } = await updateOperation()
    
    if (error) {
      console.error(`Database update error for ${entityName}:`, error)
      const errorMessage = error instanceof Error ? error.message : String(error)
      return {
        success: false,
        error: `Database update failed: ${errorMessage}`
      }
    }

    if (!data || data.length === 0) {
      return {
        success: false,
        error: `No ${entityName}s were updated - ${entityName} may not exist`
      }
    }

    return {
      success: true,
      data
    }
  } catch (error) {
    console.error(`Unexpected error during ${entityName} update:`, error)
    return {
      success: false,
      error: `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`
    }
  }
}

/**
 * Response formatter for consistent API responses
 */
export function createSuccessResponse<T>(data: T, message?: string) {
  return {
    success: true,
    data,
    ...(message && { message })
  }
}

export function createErrorResponse(error: string | ApiError, details?: unknown) {
  if (typeof error === 'string') {
    const result = { success: false, error } as { success: boolean; error: string; details?: unknown }
    if (details) result.details = details
    return result
  }
  
  const result = {
    success: false,
    error: error.message,
  } as { success: boolean; error: string; code?: string; details?: unknown }
  
  if (error.code) result.code = error.code
  if (error.details) result.details = error.details
  if (details) result.details = details
  
  return result
}