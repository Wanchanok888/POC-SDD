'use client'

import { useMemo } from 'react'
import { Chip } from '@mui/material'
import { STATUS_COLORS, PRIORITY_COLORS, UI_CONSTANTS } from '@/constants/ui'

// Known processing status types
export type KnownProcessingStatus = 'processing' | 'completed' | 'failed' | 'pending'

// Processing status types (includes unknown strings from database)
export type ProcessingStatus = KnownProcessingStatus | string | null

// Priority types
export type PriorityType = 'Important' | 'Urgent' | 'Not Urgent'

// Union type for all possible chip types
export type ChipType = ProcessingStatus | PriorityType

interface ChipConfig {
  label: string
  bgcolor: string
  color: string
  borderColor: string
}

interface UnifiedChipProps {
  type: ChipType
  size?: 'small' | 'medium'
}

export default function UnifiedChip({ type, size = 'small' }: UnifiedChipProps) {
  const config = useMemo((): ChipConfig => {
    switch (type) {
      // Processing statuses
      case 'completed':
        return {
          label: 'เสร็จสมบูรณ์',
          ...STATUS_COLORS.COMPLETED
        }
      case 'processing':
        return {
          label: 'กำลังประมวลผล',
          ...STATUS_COLORS.PROCESSING
        }
      case 'failed':
        return {
          label: 'ล้มเหลว',
          ...STATUS_COLORS.FAILED
        }
      case 'pending':
      case null:
        return {
          label: 'รอการประมวลผล',
          ...STATUS_COLORS.PENDING
        }
      // Priority types
      case 'Urgent':
        return {
          label: 'Urgent',
          ...PRIORITY_COLORS.URGENT
        }
      case 'Important':
        return {
          label: 'Important',
          ...PRIORITY_COLORS.IMPORTANT
        }
      case 'Not Urgent':
        return {
          label: 'Not Urgent',
          ...PRIORITY_COLORS.NOT_URGENT
        }
      default:
        // Fallback for unknown processing status values
        return {
          label: type || 'รอการประมวลผล',
          ...STATUS_COLORS.DEFAULT
        }
    }
  }, [type])

  return (
    <Chip
      label={config.label}
      size={size}
      sx={{
        fontSize: UI_CONSTANTS.FONT_SIZE.XS,
        fontWeight: 600,
        borderRadius: UI_CONSTANTS.BORDER_RADIUS.SM,
        lineHeight: 1.3,
        minHeight: '20px',
        display: 'inline-flex',
        alignItems: 'center',
        bgcolor: config.bgcolor,
        color: config.color,
        border: '1px solid',
        borderColor: config.borderColor,
        boxShadow: 'none'
      }}
    />
  )
}