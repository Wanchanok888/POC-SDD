'use client'

import { Box, Skeleton, CircularProgress, Typography, Paper } from '@mui/material'
import { UI_CONSTANTS } from '@/constants/ui'

// Generic loading skeleton
export function LoadingSkeleton({ 
  rows = 3, 
  height = 40, 
  animation = "wave" as const 
}: { 
  rows?: number
  height?: number
  animation?: "pulse" | "wave" | false
}) {
  return (
    <Box sx={{ p: UI_CONSTANTS.SPACING.MD }}>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton
          key={index}
          variant="rounded"
          height={height}
          animation={animation}
          sx={{ mb: UI_CONSTANTS.SPACING.SM }}
        />
      ))}
    </Box>
  )
}

// Chat loading indicator
export function ChatLoadingIndicator() {
  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      gap: UI_CONSTANTS.SPACING.SM,
      p: UI_CONSTANTS.SPACING.MD,
      border: '1px solid',
      borderRadius: UI_CONSTANTS.BORDER_RADIUS.MD,
      mb: UI_CONSTANTS.SPACING.MD
    }}>
      <CircularProgress size={16} thickness={4} />
      <Typography 
        variant="body2" 
        color="text.primary" 
        sx={{ fontSize: UI_CONSTANTS.FONT_SIZE.SM }}
      >
        AI กำลังคิด...
      </Typography>
    </Box>
  )
}

// Processing indicator
export function ProcessingIndicator({ message = "กำลังประมวลผล..." }: { message?: string }) {
  return (
    <Paper sx={{
      ...UI_CONSTANTS.FLEX.CENTER,
      p: UI_CONSTANTS.SPACING.XL,
      gap: UI_CONSTANTS.SPACING.MD,
      ...UI_CONSTANTS.CARD_STYLE,
    }}>
      <CircularProgress size={24} />
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Paper>
  )
}

// Content loading placeholder
export function ContentLoadingPlaceholder() {
  return (
    <Box sx={{ p: UI_CONSTANTS.SPACING.MD }}>
      {/* Header skeleton */}
      <Skeleton variant="text" width="60%" height={32} sx={{ mb: UI_CONSTANTS.SPACING.MD }} />
      
      {/* Card skeletons */}
      <Paper sx={{ ...UI_CONSTANTS.CARD_STYLE, p: UI_CONSTANTS.SPACING.MD, mb: UI_CONSTANTS.SPACING.LG }}>
        <Skeleton variant="text" width="40%" height={24} sx={{ mb: UI_CONSTANTS.SPACING.MD }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: UI_CONSTANTS.SPACING.SM }}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Box key={index} sx={UI_CONSTANTS.FLEX.BETWEEN}>
              <Skeleton variant="text" width="30%" />
              <Skeleton variant="text" width="40%" />
            </Box>
          ))}
        </Box>
      </Paper>
      
      {/* Transcript skeleton */}
      <Paper sx={{ ...UI_CONSTANTS.CARD_STYLE, p: UI_CONSTANTS.SPACING.MD }}>
        <Skeleton variant="text" width="50%" height={24} sx={{ mb: UI_CONSTANTS.SPACING.MD }} />
        <Box sx={{ 
          bgcolor: 'grey.50', 
          borderRadius: UI_CONSTANTS.BORDER_RADIUS.MD, 
          p: UI_CONSTANTS.SPACING.LG 
        }}>
          <Skeleton variant="text" width="100%" />
          <Skeleton variant="text" width="90%" />
          <Skeleton variant="text" width="85%" />
          <Skeleton variant="text" width="70%" />
        </Box>
      </Paper>
    </Box>
  )
}

// Button loading state
interface LoadingButtonProps {
  children: React.ReactNode
  loading?: boolean
  sx?: Record<string, unknown>
  [key: string]: unknown
}

export function LoadingButton({ 
  children, 
  loading = false, 
  ...props 
}: LoadingButtonProps) {
  return (
    <Box sx={{ position: 'relative', display: 'inline-block' }}>
      <Box {...props} sx={{ ...(props.sx || {}), opacity: loading ? 0.6 : 1 }}>
        {children}
      </Box>
      {loading && (
        <CircularProgress
          size={16}
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            marginTop: '-8px',
            marginLeft: '-8px',
          }}
        />
      )}
    </Box>
  )
}

// Tab content loading
export function TabContentLoading() {
  return (
    <Box sx={{ p: UI_CONSTANTS.SPACING.MD, height: UI_CONSTANTS.HEIGHT.FULL }}>
      <Skeleton variant="rectangular" width="100%" height="100%" animation="wave" />
    </Box>
  )
}