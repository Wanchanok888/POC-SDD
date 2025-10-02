'use client'

import { memo, useCallback, useMemo } from 'react'
import EmojiPicker, { Theme, EmojiClickData } from 'emoji-picker-react'
import { 
  Box,
  IconButton,
  Popover
} from '@mui/material'
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions'
import { useThemeDetection } from '../hooks/useThemeDetection'
import { useEmojiPicker } from '../hooks/useEmojiPicker'
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/styles'
import { getRandomEmojiColor } from '../utils/colors'


interface EmojiSelectorProps {
  selectedEmoji: string
  selectedEmojiColor?: string
  onEmojiSelect: (emoji: string, color: string) => void
  error?: boolean
  errorMessage?: string
}

const EmojiSelector = memo(function EmojiSelector({ 
  selectedEmoji, 
  selectedEmojiColor,
  onEmojiSelect, 
  error,
  errorMessage 
}: EmojiSelectorProps) {
  const { actualTheme } = useThemeDetection()
  const { anchorEl, isOpen, openPicker, closePicker } = useEmojiPicker()

  const handleEmojiClick = useCallback((emojiData: EmojiClickData) => {
    // Generate color first
    const randomColor = getRandomEmojiColor()
    
    // Close picker and update parent simultaneously for instant feedback
    closePicker()
    onEmojiSelect(emojiData.emoji, randomColor)
  }, [closePicker, onEmojiSelect])

  // Memoize button styles to prevent recalculation on every render
  const buttonStyles = useMemo(() => {
    const hasEmojiWithColor = selectedEmoji && selectedEmojiColor
    const hasEmojiOnly = selectedEmoji && !selectedEmojiColor
    
    let bgColor: string = COLORS.background.light // default
    if (hasEmojiWithColor) bgColor = selectedEmojiColor as string
    else if (hasEmojiOnly) bgColor = 'transparent'

    let hoverBgColor: string = COLORS.background.hover // default
    let hoverOpacity = 1
    if (hasEmojiWithColor) {
      hoverBgColor = selectedEmojiColor as string
      hoverOpacity = 0.8
    }

    return {
      width: 40,
      height: 40,
      marginBottom: '5px',
      border: error ? `1px solid ${COLORS.error}` : `1px solid ${COLORS.border}`,
      borderRadius: SPACING.borderRadius,
      fontSize: '24px',
      bgcolor: bgColor,
      '&:hover': {
        bgcolor: hoverBgColor,
        opacity: hoverOpacity
      }
    }
  }, [selectedEmoji, selectedEmojiColor, error])

  // Memoize EmojiPicker props to prevent re-renders
  const pickerProps = useMemo(() => ({
    onEmojiClick: handleEmojiClick,
    width: 320,
    height: 400,
    skinTonesDisabled: true,
    searchDisabled: false,
    previewConfig: {
      showPreview: false
    },
    theme: actualTheme === 'dark' ? Theme.DARK : Theme.LIGHT,
    lazyLoadEmojis: true,
    autoFocusSearch: false
  }), [handleEmojiClick, actualTheme])

  return (
    <Box>
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: SPACING.gap.small,
        mb: SPACING.gap.small
      }}>
        <Box sx={{ fontSize: TYPOGRAPHY.fontSize.body, color: 'text.secondary' }}>
          Select Emoji
        </Box>
      </Box>
      
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: SPACING.gap.small
      }}>
        <IconButton
          onClick={openPicker}
          sx={buttonStyles}
        >
          {selectedEmoji || <EmojiEmotionsIcon sx={{ fontSize: '16px', color: COLORS.text.muted }} />}
        </IconButton>
        
        {selectedEmoji && (
          <Box sx={{ 
            fontSize: TYPOGRAPHY.fontSize.body, 
            color: 'text.secondary',
            ml: SPACING.gap.small
          }}>
            Selected: {selectedEmoji}
          </Box>
        )}
      </Box>
      
      {error && errorMessage && (
        <Box sx={{ 
          fontSize: TYPOGRAPHY.fontSize.small, 
          color: COLORS.error, 
          mt: 0.5,
          ml: 1.75
        }}>
          {errorMessage}
        </Box>
      )}
      
      <Popover
        open={isOpen}
        anchorEl={anchorEl}
        onClose={closePicker}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <EmojiPicker {...pickerProps} />
      </Popover>
    </Box>
  )
})

export default EmojiSelector