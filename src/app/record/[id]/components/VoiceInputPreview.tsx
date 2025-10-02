'use client'

import { 
  Box, 
  Paper, 
  Typography, 
  TextField, 
  Button, 
  IconButton,
  Chip,
  LinearProgress,
  Alert,
  Divider 
} from '@mui/material'
import { 
  Edit, 
  Send, 
  Cancel, 
  Refresh, 
  Mic,
  CheckCircle
} from '@mui/icons-material'
import { useState, useEffect } from 'react'

interface VoiceInputPreviewProps {
  isVisible: boolean
  transcriptionState: 'idle' | 'preparing' | 'recording' | 'stopping' | 'processing' | 'completed' | 'error'
  transcribedText: string
  editableText: string
  isEditing: boolean
  confidence: number
  error: string | null
  isProcessing: boolean
  onEdit: () => void
  onTextChange: (text: string) => void
  onAccept: () => void
  onCancel: () => void
  onRetry?: () => void
  recordingTime?: number
}

export default function VoiceInputPreview({
  isVisible,
  transcriptionState,
  transcribedText,
  editableText,
  isEditing,
  confidence,
  error,
  isProcessing,
  onEdit,
  onTextChange,
  onAccept,
  onCancel,
  onRetry,
  recordingTime = 0,
}: VoiceInputPreviewProps) {
  const [localText, setLocalText] = useState(editableText)

  useEffect(() => {
    setLocalText(editableText)
  }, [editableText])

  const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newText = event.target.value
    setLocalText(newText)
    onTextChange(newText)
  }

  const formatRecordingTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'success'
    if (confidence >= 0.6) return 'warning'
    return 'error'
  }

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return 'ความแม่นยำสูง'
    if (confidence >= 0.6) return 'ความแม่นยำปานกลาง'
    return 'ความแม่นยำต่ำ'
  }

  if (!isVisible) return null

  return (
    <Paper 
      elevation={3}
      sx={{
        p: 2,
        mb: 2,
        borderRadius: 2,
        backgroundColor: '#F8F9FA',
        border: '1px solid #E9ECEF',
      }}
    >
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Box display="flex" alignItems="center" gap={1}>
          <Mic color="primary" fontSize="small" />
          <Typography variant="subtitle2" color="primary" fontWeight={600}>
            {transcriptionState === 'recording' ? 'กำลังบันทึก...' : 'ข้อความจากเสียง'}
          </Typography>
          {transcriptionState === 'recording' && (
            <Chip 
              label={formatRecordingTime(recordingTime)}
              size="small"
              color="error"
              sx={{ fontFamily: 'monospace' }}
            />
          )}
        </Box>
        
        <IconButton 
          onClick={onCancel} 
          size="small"
          sx={{ color: 'text.secondary' }}
        >
          <Cancel />
        </IconButton>
      </Box>

      {/* Loading State */}
      {(transcriptionState === 'processing' || isProcessing) && (
        <Box mb={2}>
          <Box display="flex" alignItems="center" gap={1} mb={1}>
            <Typography variant="body2" color="text.secondary">
              กำลังแปลงเสียงเป็นข้อความ...
            </Typography>
          </Box>
          <LinearProgress sx={{ borderRadius: 1 }} />
        </Box>
      )}

      {/* Error State */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 2 }}
          action={
            onRetry && (
              <Button
                color="inherit"
                size="small"
                onClick={onRetry}
                startIcon={<Refresh />}
              >
                ลองใหม่
              </Button>
            )
          }
        >
          {error}
        </Alert>
      )}

      {/* Success State with Text */}
      {transcribedText && !error && (
        <>
          {/* Confidence Score */}
          {confidence > 0 && (
            <Box mb={2}>
              <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                <CheckCircle 
                  color={getConfidenceColor(confidence) as 'success' | 'warning' | 'error'}
                  fontSize="small" 
                />
                <Typography variant="caption" color="text.secondary">
                  {getConfidenceText(confidence)} ({Math.round(confidence * 100)}%)
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={confidence * 100}
                color={getConfidenceColor(confidence) as 'success' | 'warning' | 'error'}
                sx={{ height: 4, borderRadius: 2 }}
              />
            </Box>
          )}

          <Divider sx={{ mb: 2 }} />

          {/* Transcribed Text Display/Edit */}
          {isEditing ? (
            <Box mb={2}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                maxRows={6}
                value={localText}
                onChange={handleTextChange}
                placeholder="แก้ไขข้อความ..."
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#FFFFFF',
                    borderRadius: 2,
                  },
                }}
                inputProps={{
                  style: {
                    fontSize: '14px',
                    lineHeight: 1.5,
                  }
                }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                แก้ไขข้อความแล้วกด &quot;ส่งข้อความ&quot; เพื่อส่ง
              </Typography>
            </Box>
          ) : (
            <Box mb={2}>
              <Paper
                sx={{
                  p: 2,
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E0E0E0',
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                  {transcribedText}
                </Typography>
              </Paper>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                กดปุ่มแก้ไขหากต้องการปรับแต่งข้อความ
              </Typography>
            </Box>
          )}

          {/* Action Buttons */}
          <Box display="flex" gap={1} justifyContent="flex-end">
            {isEditing ? (
              <>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    setLocalText(transcribedText)
                    onTextChange(transcribedText)
                  }}
                  sx={{ textTransform: 'none' }}
                >
                  รีเซ็ต
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  onClick={onAccept}
                  startIcon={<Send />}
                  disabled={!localText.trim()}
                  sx={{ textTransform: 'none' }}
                >
                  ส่งข้อความ
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={onEdit}
                  startIcon={<Edit />}
                  sx={{ textTransform: 'none' }}
                >
                  แก้ไข
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  onClick={onAccept}
                  startIcon={<Send />}
                  sx={{ textTransform: 'none' }}
                >
                  ส่งข้อความ
                </Button>
              </>
            )}
          </Box>
        </>
      )}

      {/* Recording State */}
      {transcriptionState === 'recording' && (
        <Box textAlign="center" py={2}>
          <Box 
            sx={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              backgroundColor: 'error.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 2',
              animation: 'pulse 1s infinite',
              '@keyframes pulse': {
                '0%': { transform: 'scale(1)' },
                '50%': { transform: 'scale(1.1)' },
                '100%': { transform: 'scale(1)' },
              },
            }}
          >
            <Mic sx={{ color: 'white', fontSize: 30 }} />
          </Box>
          <Typography variant="body2" color="text.secondary">
            กำลังฟัง... พูดข้อความที่ต้องการส่ง
          </Typography>
        </Box>
      )}

      {/* Preparing State */}
      {transcriptionState === 'preparing' && (
        <Box textAlign="center" py={2}>
          <Typography variant="body2" color="text.secondary">
            กำลังเตรียมไมโครโฟน...
          </Typography>
        </Box>
      )}
    </Paper>
  )
}