'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Box, Typography, Button, Alert, Paper } from '@mui/material'
import { Refresh, BugReport } from '@mui/icons-material'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo
    })

    // Custom error logging
    this.props.onError?.(error, errorInfo)
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo)
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null })
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback
      }

      // Default error UI
      return (
        <Paper sx={{ 
          p: 4, 
          m: 2,
          borderRadius: 3,
          border: '2px solid',
          borderColor: 'error.light',
          bgcolor: 'error.light',
          textAlign: 'center'
        }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <BugReport sx={{ fontSize: 48, color: 'error.main' }} />
            
            <Typography variant="h6" color="error.dark" sx={{ fontWeight: 600 }}>
              เกิดข้อผิดพลาดไม่คาดคิด
            </Typography>
            
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400 }}>
              ขออพัยในความไม่สะดวก เราได้บันทึกข้อผิดพลาดนี้แล้วและกำลังดำเนินการแก้ไข
            </Typography>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <Alert severity="error" sx={{ mt: 2, textAlign: 'left', width: '100%' }}>
                <Typography variant="caption" component="div" sx={{ fontFamily: 'monospace' }}>
                  <strong>Error:</strong> {this.state.error.message}
                </Typography>
                {this.state.errorInfo && (
                  <Typography variant="caption" component="div" sx={{ fontFamily: 'monospace', mt: 1 }}>
                    <strong>Stack:</strong> {this.state.errorInfo.componentStack}
                  </Typography>
                )}
              </Alert>
            )}

            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <Button
                variant="outlined"
                onClick={this.handleReset}
                startIcon={<Refresh />}
                sx={{ textTransform: 'none' }}
              >
                ลองอีกครั้ง
              </Button>
              
              <Button
                variant="contained"
                onClick={this.handleReload}
                sx={{ textTransform: 'none' }}
              >
                รีโหลดหน้า
              </Button>
            </Box>
          </Box>
        </Paper>
      )
    }

    return this.props.children
  }
}

// Hook version for functional components
export function useErrorBoundary() {
  const [error, setError] = React.useState<Error | null>(null)
  
  const resetError = React.useCallback(() => {
    setError(null)
  }, [])
  
  const captureError = React.useCallback((error: Error) => {
    setError(error)
  }, [])
  
  React.useEffect(() => {
    if (error) {
      throw error
    }
  }, [error])
  
  return { resetError, captureError }
}

// Specific error boundaries for different sections
export function ChatErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      fallback={
        <Alert severity="error" sx={{ m: 2 }}>
          <Typography variant="body2">
            เกิดข้อผิดพลาดในระบบแชท กรุณารีโหลดหน้าเว็บ
          </Typography>
        </Alert>
      }
      onError={(error, errorInfo) => {
        // Log chat-specific errors
        console.error('Chat Error:', error, errorInfo)
      }}
    >
      {children}
    </ErrorBoundary>
  )
}

export default ErrorBoundary