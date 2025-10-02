'use client'

import { useState, useCallback } from 'react'

export function useEmojiPicker() {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)

  const openPicker = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }, [])

  const closePicker = useCallback(() => {
    setAnchorEl(null)
  }, [])

  // Remove selectEmoji - let parent component handle emoji selection
  // This reduces the number of state updates in the chain

  return {
    anchorEl,
    isOpen: Boolean(anchorEl),
    openPicker,
    closePicker
  }
}