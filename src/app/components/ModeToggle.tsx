'use client'

import React from 'react'
import { useColorScheme } from '@mui/material/styles'
import { 
  Box, 
  Typography, 
  ButtonGroup,
  Button
} from '@mui/material'
import {
  WbSunny as LightIcon,
  SettingsSystemDaydream as SystemIcon,
  DarkMode as DarkIcon
} from '@mui/icons-material'

export default function ModeToggle() {
  const { mode, setMode } = useColorScheme()

  const handleModeChange = (newMode: 'light' | 'system' | 'dark') => {
    setMode(newMode)
  }

  const modes = [
    { key: 'light', label: 'Light', icon: <LightIcon sx={{ fontSize: '14px' }} /> },
    { key: 'system', label: 'System', icon: <SystemIcon sx={{ fontSize: '14px' }} /> },
    { key: 'dark', label: 'Dark', icon: <DarkIcon sx={{ fontSize: '14px' }} /> }
  ]

  return (
    <Box sx={{ px: 2, py: 1 }} suppressHydrationWarning>
      <Typography variant="caption" sx={{ 
        color: 'text.secondary',
        textTransform: 'uppercase',
        letterSpacing: 1,
        fontSize: '0.7rem',
        mb: 1,
        display: 'block'
      }}>
        MODE
      </Typography>
      
      <ButtonGroup
        variant="outlined"
        fullWidth
        sx={{
          '& .MuiButton-root': {
            textTransform: 'none',
            marginBottom: 1,
            fontSize: '14px',
            minHeight: '36px',
            borderColor: 'rgba(128, 128, 128, 0.3)',
            color: 'text.secondary',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: '#f3e8ff',
              color: 'primary.main',
              ...((theme) => theme.applyStyles('dark', {
                bgcolor: 'rgba(183, 148, 246, 0.3)'
              }))
            },
            '&:focus': {
              borderColor: 'rgba(183, 148, 246, 0.15)',
              bgcolor: 'rgba(183, 148, 246, 0.05)',
              outline: 'none'
            }
          },
          '& .MuiButton-contained': {
            bgcolor: 'rgba(183, 148, 246, 0.15)',
            color: 'primary.main',
            border: '1px solid',
            borderColor: 'primary.main !important',
            boxShadow: 'none',
            '&:hover': {
              bgcolor: 'rgba(183, 148, 246, 0.2)',
              color: 'primary.main',
              boxShadow: 'none',
              border: '1px solid',
              borderColor: 'primary.main !important'
            },
            '&:focus': {
              bgcolor: 'rgba(183, 148, 246, 0.15)',
              color: 'primary.main',
              border: '1px solid',
              borderColor: 'primary.main !important',
              outline: 'none'
            }
          }
        }}
      >
        {modes.map((modeItem) => (
          <Button
            key={modeItem.key}
            variant={mode === modeItem.key ? 'contained' : 'outlined'}
            onClick={() => handleModeChange(modeItem.key as 'light' | 'system' | 'dark')}
            aria-label={modeItem.label}
          >
            {modeItem.icon}
          </Button>
        ))}
      </ButtonGroup>
    </Box>
  )
}