'use client'

import { useState } from 'react'
import { Card, CardContent, Typography, Box } from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import AddRecordModal from './AddRecordModal'

interface AddRecordCardProps {
  onCreateRecord?: (recordName: string, emoji: string, iconColor: string) => void
}

export default function AddRecordCard({ onCreateRecord }: AddRecordCardProps) {
  const [modalOpen, setModalOpen] = useState(false)

  const handleSaveRecord = (recordName: string, emoji: string, iconColor: string) => {
    onCreateRecord?.(recordName, emoji, iconColor)
  }

  return (
    <>
      <AddRecordModal 
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveRecord}
      />
    <Card sx={{ 
      width: '100%',
      height: 250,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      border: '2px dashed',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      borderRadius: 3,
      boxShadow: 'none',
      '&:hover': {
        borderColor: 'primary.main',
        bgcolor: 'rgba(183, 148, 246, 0.1)'
      }
    }} onClick={() => setModalOpen(true)}>
        <CardContent sx={{ 
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <Box sx={{
            width: 40,
            height: 40,
            bgcolor: 'primary.main',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2
          }}>
            <AddIcon sx={{ fontSize: 16, color: 'primary.contrastText' }} />
          </Box>
          <Typography variant="body1" sx={{ 
            fontWeight: 500,
            fontSize: '14px',
            color: 'text.primary'
          }}>
            สร้าง Record ใหม่
          </Typography>
        </CardContent>
      </Card>
    </>
  )
}