'use client'

import { useCallback, useId } from 'react'
import { Box, TextField, IconButton, Paper } from '@mui/material'
import { Send } from '@mui/icons-material'

interface ChatInputProps {
  value: string
  onChange: (value: string) => void
  onSend: (message: string) => void
  disabled?: boolean
  placeholder?: string
}

export default function ChatInput({
  value,
  onChange,
  onSend,
  disabled = false,
  placeholder = "พิมพ์ข้อความ..."
}: ChatInputProps) {
  const hintId = useId()
  const MAX_LENGTH = 1000
  const isOverLimit = value.length > MAX_LENGTH
  const canSend = !disabled && !!value.trim() && !isOverLimit

  const handleSend = useCallback(() => {
    const trimmedValue = value.trim()
    if (trimmedValue && !disabled && !isOverLimit) {
      onSend(trimmedValue)
    }
  }, [value, disabled, isOverLimit, onSend])

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    // Avoid triggering while using IME/composition
    if (event.nativeEvent.isComposing || event.key === 'Process') return

    const isEnter = event.key === 'Enter'
    const isShift = event.shiftKey
    const isCmdCtrlEnter = (event.metaKey || event.ctrlKey) && isEnter

    if ((isEnter && !isShift) || isCmdCtrlEnter) {
      event.preventDefault()
      handleSend()
    }
  }, [handleSend])

  const handleChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value)
  }, [onChange])

  return (
    <Paper 
      elevation={0}
      sx={{ 
        p: '10px'
      }}
    >
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
        <TextField
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          multiline
          minRows={1}
          maxRows={4}
          variant="outlined"
          size="small"
          fullWidth
          aria-describedby={hintId}
          sx={{
            '& .MuiOutlinedInput-root': {
              fontSize: '14px',
              borderRadius: 2,
              backgroundColor: 'background.paper',
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: disabled ? 'divider' : 'primary.main',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: disabled ? 'divider' : 'primary.main',
              },
              '& .MuiInputBase-input': {
                py: 1.5,
                resize: 'none',
                '&::placeholder': {
                  color: 'text.secondary',
                  opacity: 0.7
                }
              }
            },
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: 'divider',
            }
          }}
        />

        <IconButton
          onClick={handleSend}
          disabled={!canSend}
          size="small"
          aria-label="ส่งข้อความ"
          sx={{
            bgcolor: canSend ? 'primary.main' : 'grey.300',
            color: canSend ? 'primary.contrastText' : 'text.secondary',
            width: 36,
            height: 36,
            mb: 0.5,
            '&:hover': {
              bgcolor: canSend ? 'primary.dark' : 'grey.400',
            },
            '&:disabled': {
              bgcolor: 'grey.200',
              color: 'text.disabled'
            },
          }}
        >
          <Send sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      {/* Character counter */}
      {value.length > 800 && (
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          mt: 1 
        }}>
          <Box
            sx={{
              fontSize: '11px',
              color: isOverLimit ? 'error.main' : 'text.secondary',
              opacity: 0.7
            }}
          >
            {value.length}/{MAX_LENGTH}
          </Box>
        </Box>
      )}

      {/* Hint text */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        mt: 1 
      }}>
        <Box
          id={hintId}
          sx={{
            fontSize: '11px',
            color: 'text.secondary',
            opacity: 0.5
          }}
        >
          กด Enter เพื่อส่ง, Shift+Enter เพื่อขึ้นบรรทัดใหม่, Ctrl/Cmd+Enter ก็ส่งได้
        </Box>
      </Box>
    </Paper>
  )
}
