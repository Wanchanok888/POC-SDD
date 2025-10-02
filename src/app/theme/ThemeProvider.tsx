'use client'

import * as React from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'

interface AppThemeProviderProps {
  children: React.ReactNode
}

export default function AppThemeProvider({ children }: AppThemeProviderProps) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const theme = createTheme({
    typography: {
      fontFamily: [
        'Inter',
        'Noto Sans Thai',
        '-apple-system',
        'BlinkMacSystemFont',
        'Segoe UI',
        'Roboto',
        'Helvetica Neue',
        'Arial',
        'sans-serif'
      ].join(','),
    },
    colorSchemes: {
      light: {
        palette: {
          primary: {
            main: '#b794f6',
          },
          info: {
            main: '#29b6f6',
            light: '#b3e5fc',
            contrastText: '#333',
          },
        },
      },
      dark: {
        palette: {
          primary: {
            main: '#b794f6',
          },
          info: {
            main: '#29b6f6',
            light: 'rgba(41, 182, 246, 0.2)',
            contrastText: '#e3f2fd',
          },
          background: {
            default: '#1a1a1a',
            paper: '#2a2a2a',
          },
          // Custom colors for dark cards
          action: {
            selected: '#333333', // เข้มกว่า paper
          },
          text: {
            primary: '#ffffff',
            secondary: 'rgba(255, 255, 255, 0.8)',
          },
        },
      },
    },
    cssVariables: {
      colorSchemeSelector: 'class'
    },
  })

  if (!mounted) {
    return (
      <div style={{ visibility: 'hidden' }}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </div>
    )
  }

  return (
    <ThemeProvider 
      theme={theme} 
      defaultMode="dark" 
      modeStorageKey="smart-records-theme-mode" 
      disableTransitionOnChange
    >
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}