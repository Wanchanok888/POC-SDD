'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useState, useCallback, memo } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField, 
  Button
} from '@mui/material'
import EmojiSelector from './EmojiSelector'
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/styles'
import { useCreateRecord } from '@/hooks/useRecords'
import type { InsertRecord } from '@/types/database'

const recordSchema = z.object({
  recordName: z.string().min(1, 'Record name is required').trim(),
  emoji: z.string().min(1, 'Please select an emoji')
})

type RecordFormData = z.infer<typeof recordSchema>

interface AddRecordModalProps {
  open: boolean
  onClose: () => void
  onSave: (recordName: string, emoji: string, iconColor: string) => void
}

const AddRecordModal = memo(function AddRecordModal({ open, onClose, onSave }: AddRecordModalProps) {
  const [selectedEmoji, setSelectedEmoji] = useState('')
  const [selectedEmojiColor, setSelectedEmojiColor] = useState('')
  const router = useRouter()
  const createRecord = useCreateRecord()
  
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid }
  } = useForm<RecordFormData>({
    resolver: zodResolver(recordSchema),
    mode: 'onChange',
    defaultValues: {
      recordName: '',
      emoji: ''
    }
  })

  const onSubmit = useCallback(async (data: RecordFormData) => {
    const newRecord: InsertRecord = {
      title: data.recordName,
      icon: data.emoji,
      icon_color: selectedEmojiColor,
      record_count: 0,
      note: null,
      tag: 'Not Urgent'
    }

    createRecord.mutate(newRecord, {
      onSuccess: (insertedRecord) => {
        // Call onSave callback
        onSave(data.recordName, data.emoji, selectedEmojiColor)
        
        // Reset form
        reset()
        setSelectedEmoji('')
        setSelectedEmojiColor('')
        onClose()
        
        // Navigate to record detail page
        router.push(`/record/${insertedRecord.id}`)
      },
      onError: (error) => {
        console.error('Error creating record:', error)
      }
    })
  }, [createRecord, onSave, reset, onClose, selectedEmojiColor, router])

  const handleCancel = useCallback(() => {
    reset()
    setSelectedEmoji('')
    setSelectedEmojiColor('')
    onClose()
  }, [reset, onClose])

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && isValid) {
      handleSubmit(onSubmit)()
    }
  }, [handleSubmit, onSubmit, isValid])

  const handleEmojiSelect = useCallback((emoji: string, color: string) => {
    // Update UI state immediately for instant visual feedback
    setSelectedEmoji(emoji)
    setSelectedEmojiColor(color)
    
    // Update form state immediately (validation is fast enough)
    setValue('emoji', emoji, { shouldValidate: true })
  }, [setValue])

  return (
    <Dialog 
      open={open} 
      onClose={handleCancel}
      maxWidth="sm"
      sx={{
        '& .MuiDialog-container': {
          alignItems: 'flex-start',
          paddingTop: '10vh'
        },
        '& .MuiDialog-paper': {
          borderRadius: 3,
          width: 440,
          minHeight: 'auto',
          maxHeight: 'auto',
          margin: 0
        }
      }}
    >
      <DialogTitle sx={{ 
        fontSize: TYPOGRAPHY.fontSize.title, 
        fontWeight: 600, 
        pb: SPACING.gap.small, 
        px: 3, 
        pt: 3
      }}>
        Create Record
      </DialogTitle>
      
      <DialogContent sx={{ 
        pb: SPACING.gap.large, 
        px: 3, 
        pt: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: SPACING.gap.large
      }}>
        <EmojiSelector
          selectedEmoji={selectedEmoji}
          selectedEmojiColor={selectedEmojiColor}
          onEmojiSelect={handleEmojiSelect}
          error={!!errors.emoji}
          errorMessage={errors.emoji?.message}
        />
        
        <TextField
          {...register('recordName')}
          autoFocus
          fullWidth
          label="Record Name"
          variant="outlined"
          size="small"
          onKeyDown={handleKeyDown}
          error={!!errors.recordName}
          helperText={errors.recordName?.message}
          autoComplete="off"
          sx={{ 
            '& .MuiInputLabel-root': { fontSize: TYPOGRAPHY.fontSize.body },
            '& .MuiInputBase-input': { fontSize: TYPOGRAPHY.fontSize.body },
            '& .MuiOutlinedInput-root': {
              borderRadius: SPACING.borderRadius
            }
          }}
          placeholder="Fill Record Name"
        />
      </DialogContent>
      
      <DialogActions sx={{ 
        px: 3, 
        pb: 3, 
        gap: 0.5, 
        justifyContent: 'flex-end',
        pt: 0
      }}>
        <Button
          onClick={handleCancel}
          variant="outlined"
          size="small"
          sx={{ 
            fontSize: TYPOGRAPHY.fontSize.body,
            minWidth: 72,
            borderRadius: SPACING.borderRadius,
            px: 2.5,
            borderColor: COLORS.border,
            color: COLORS.text.secondary,
            textTransform: 'none',
            '&:hover': { 
              borderColor: COLORS.hover.border, 
              bgcolor: COLORS.hover.background, 
              color: COLORS.hover.primary 
            }
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="contained"
          size="small"
          disabled={!isValid || !selectedEmoji}
          sx={{ 
            fontSize: TYPOGRAPHY.fontSize.body,
            minWidth: 72,
            borderRadius: SPACING.borderRadius,
            px: 2.5,
            bgcolor: COLORS.primary,
            textTransform: 'none',
            color: 'primary.contrastText',
            boxShadow: 'none',
            '&:hover': { 
              bgcolor: COLORS.primary,
              color: 'primary.contrastText',
              boxShadow: 'none'
            },
            '&:disabled': {
              bgcolor: COLORS.border,
              color: COLORS.text.muted
            }
          }}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  )
})

export default AddRecordModal