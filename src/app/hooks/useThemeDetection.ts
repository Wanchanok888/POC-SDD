'use client'

import { useState, useEffect } from 'react'
import { useColorScheme } from '@mui/material'

export function useThemeDetection() {
  const [mounted, setMounted] = useState(false)
  const { mode } = useColorScheme()
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    setMounted(true)
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    setSystemTheme(mediaQuery.matches ? 'dark' : 'light')
    
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light')
    }
    
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const actualTheme = mode === 'system' ? systemTheme : mode

  return {
    mounted,
    actualTheme: actualTheme as 'light' | 'dark'
  }
}