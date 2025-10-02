'use client'

import { Card, CardContent, Typography, Box, Tooltip, IconButton } from '@mui/material'
import { DragIndicator } from '@mui/icons-material'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useRouter } from 'next/navigation'
import { useCallback, useMemo } from 'react'
import RecordIcon from './RecordIcon'
import { formatDate, isTextOverflowing, isNoteOverflowing } from './utils'
import UnifiedChip, { type TagType } from '@/components/UnifiedChip'
import { usePrefetchRecord } from '@/hooks/useRecords'
import { debounce } from '@/utils/debounce'

interface NotebookCardProps {
  notebook: {
    id: string
    title: string
    icon: string
    iconColor: string
    note?: string
    updatedAt: Date
    recordCount: number
    tag: TagType
  }
  onClick?: () => void
  isDragging?: boolean
}

export default function NotebookCard({ notebook, onClick, isDragging }: NotebookCardProps) {
  const router = useRouter()
  const prefetchRecord = usePrefetchRecord()
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: notebook.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const handleCardClick = useCallback(() => {
    router.push(`/record/${notebook.id}`)
    onClick?.()
  }, [router, notebook.id, onClick])

  const debouncedPrefetch = useMemo(
    () => debounce(() => {
      if (!isDragging) {
        prefetchRecord(notebook.id)
      }
    }, 200),
    [prefetchRecord, notebook.id, isDragging]
  )

  const handleMouseEnter = useCallback(() => {
    debouncedPrefetch()
  }, [debouncedPrefetch])
  const renderTitle = () => {
    const titleSx = {
      fontWeight: 600,
      fontSize: '16px',
      lineHeight: 1.4,
      mb: 2,
      overflow: 'hidden',
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical',
      cursor: 'pointer',
      wordBreak: 'break-word',
      height: '44.8px', // 16px * 1.4 line-height * 2 lines
      color: 'text.primary'
    }

    if (isTextOverflowing(notebook.title)) {
      return (
        <Tooltip title={notebook.title} placement="top">
          <Typography variant="h6" sx={titleSx}>
            {notebook.title}
          </Typography>
        </Tooltip>
      )
    }

    return (
      <Typography variant="h6" sx={titleSx}>
        {notebook.title}
      </Typography>
    )
  }

  const renderNote = () => {
    if (!notebook.note) return null

    const noteSx = {
      bgcolor: 'info.light',
      color: 'info.contrastText',
      fontSize: '12px',
      lineHeight: 1.3,
      mb: 1,
      px: 1.5,
      py: 0.5,
      borderRadius: 3,
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      textOverflow: 'ellipsis'
    }

    if (isNoteOverflowing(notebook.note)) {
      return (
        <Tooltip title={notebook.note} placement="top">
          <Typography variant="body2" sx={{ ...noteSx, cursor: 'pointer' }}>
            {notebook.note}
          </Typography>
        </Tooltip>
      )
    }

    return (
      <Typography variant="body2" sx={noteSx}>
        {notebook.note}
      </Typography>
    )
  }

  const renderTag = () => {
    return <UnifiedChip type={notebook.tag} />
  }

  return (
    <Card 
      ref={setNodeRef}
      style={style}
      {...attributes}
      sx={{ 
        width: '100%',
        height: 250,
        cursor: 'pointer',
        bgcolor: 'background.paper',
        borderRadius: 3,
        boxShadow: 'none',
        border: '2px solid',
        borderColor: isDragging ? 'transparent' : 'divider',
        opacity: isDragging ? 0.3 : 1,
        transform: isDragging ? 'scale(0.98)' : 'scale(1)',
        transition: 'all 0.2s ease',
        position: 'relative',
        '&:hover': {
          bgcolor: isDragging ? 'transparent' : 'rgba(183, 148, 246, 0.1)',
          borderColor: isDragging ? 'transparent' : 'primary.main',
          transform: isDragging ? 'scale(0.98)' : 'scale(1.02)'
        }
      }} 
      onClick={handleCardClick}
      onMouseEnter={handleMouseEnter}
    >
      {/* Drag Handle */}
      <IconButton
        {...listeners}
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          cursor: 'grab',
          color: 'text.secondary',
          opacity: 0.6,
          '&:hover': {
            opacity: 1,
            bgcolor: 'rgba(0, 0, 0, 0.04)'
          },
          '&:active': {
            cursor: 'grabbing'
          }
        }}
      >
        <DragIndicator fontSize="small" />
      </IconButton>

      <CardContent sx={{ 
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        p: 3,
        '&:last-child': { pb: 3 }
      }}>
        <Box sx={{ 
          display: 'flex',
          alignItems: 'center',
          mb: 2,
          minHeight: 40
        }}>
          <RecordIcon icon={notebook.icon} iconColor={notebook.iconColor} />
        </Box>
        
        {renderTitle()}
        
        <Box sx={{ mt: 'auto' }}>
          {renderNote()}
          <Box sx={{ mb: 0.5 }}>
            {renderTag()}
          </Box>
          <Typography variant="caption" sx={{ 
            color: 'text.secondary',
            fontSize: '12px',
            lineHeight: 1.2
          }}>
            {formatDate(notebook.updatedAt)} • แก้ไขข้อมูล {notebook.recordCount} รายการ
          </Typography>
        </Box>
      </CardContent>
    </Card>
  )
}