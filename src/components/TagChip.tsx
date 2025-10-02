'use client'

import { Chip } from '@mui/material'

export type TagType = 'Important' | 'Urgent' | 'Not Urgent'

interface TagChipProps {
  tag: TagType
  size?: 'small' | 'medium'
}

export default function TagChip({ tag, size = 'small' }: TagChipProps) {
  const getTagColor = (tag: TagType) => {
    switch (tag) {
      case 'Urgent':
        return { bgcolor: '#fff5f5', color: '#e53e3e', borderColor: '#feb2b2' }
      case 'Important':
        return { bgcolor: '#fffaf0', color: '#dd6b20', borderColor: '#fbb040' }
      case 'Not Urgent':
        return { bgcolor: '#f0fff4', color: '#22543d', borderColor: '#68d391' }
      default:
        return { bgcolor: '#f7fafc', color: '#2d3748', borderColor: '#cbd5e0' }
    }
  }

  const tagColors = getTagColor(tag)
  
  return (
    <Chip
      label={tag}
      size={size}
      sx={{
        ...tagColors,
        fontSize: '11px',
        fontWeight: 600,
        borderRadius: 2,
        lineHeight: 1.3,
        minHeight: '20px',
        display: 'inline-flex',
        alignItems: 'center',
        boxShadow: 'none',
        border: '1px solid',
        borderColor: tagColors.borderColor
      }}
    />
  )
}