'use client'

import { Box, Typography, Paper, Chip } from '@mui/material'
import { ChatMessage } from '@/types/chat'
import { formatDistanceToNow } from 'date-fns'
import { th } from 'date-fns/locale'

interface MessageBubbleProps {
  message: ChatMessage
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const timestamp = new Date(message.timestamp)
  const timeAgo = formatDistanceToNow(timestamp, { locale: th, addSuffix: true })

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        mb: 1
      }}
    >
      <Box sx={{ maxWidth: '85%', display: 'flex', flexDirection: 'column' }}>
        <Paper
          sx={{
            p: 2,
            bgcolor: isUser ? 'primary.main' : 'transparent',
            color: isUser ? 'primary.contrastText' : 'text.primary',
            border: isUser ? 'none' : 1,
            borderColor: isUser ? 'none' : 'grey.400',
            borderRadius: 2,
            borderTopRightRadius: isUser ? 0.5 : 2,
            borderTopLeftRadius: isUser ? 2 : 0.5,
            boxShadow: isUser ? 1 : 0,
            wordWrap: 'break-word',
            '&:hover': {
              boxShadow: isUser ? 2 : 0
            }
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontSize: '14px',
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap'
            }}
          >
            {message.content}
          </Typography>

          {/* Show metadata for suggested questions */}
          {message.is_suggested_question && (
            <Box sx={{ mt: 1 }}>
              <Chip
                label="คำถามแนะนำ"
                size="small"
                variant="outlined"
                sx={{
                  fontSize: '12px',
                  height: 20,
                  borderColor: isUser ? 'primary.contrastText' : 'primary.main',
                  color: isUser ? 'primary.contrastText' : 'primary.main'
                }}
              />
            </Box>
          )}
        </Paper>

        {/* Timestamp and metadata */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            mt: 0.5,
            px: 1,
            justifyContent: isUser ? 'flex-end' : 'flex-start'
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontSize: '11px',
              color: 'text.secondary',
              opacity: 0.7
            }}
          >
            {timeAgo}
          </Typography>

          {/* Show token usage for AI responses */}
          {!isUser && message.token_usage && (
            <>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '11px',
                  color: 'text.secondary',
                  opacity: 0.5
                }}
              >
                •
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '11px',
                  color: 'text.secondary',
                  opacity: 0.7
                }}
              >
                {message.token_usage} tokens
              </Typography>
            </>
          )}

          {/* Show response time for AI responses */}
          {!isUser && message.response_time && message.response_time > 1000 && (
            <>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '11px',
                  color: 'text.secondary',
                  opacity: 0.5
                }}
              >
                •
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '11px',
                  color: 'text.secondary',
                  opacity: 0.7
                }}
              >
                {(message.response_time / 1000).toFixed(1)}s
              </Typography>
            </>
          )}

          {/* Show audio indicator */}
          {message.audio_input && (
            <>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '11px',
                  color: 'text.secondary',
                  opacity: 0.5
                }}
              >
                •
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  fontSize: '11px',
                  color: 'text.secondary',
                  opacity: 0.7
                }}
              >
                🎤 เสียง
              </Typography>
            </>
          )}
        </Box>

        {/* Error state */}
        {message.status === 'error' && (
          <Box sx={{ mt: 1, px: 1 }}>
            <Typography
              variant="caption"
              sx={{
                fontSize: '11px',
                color: 'error.main',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5
              }}
            >
              ⚠️ {message.error_message || 'เกิดข้อผิดพลาด'}
            </Typography>
          </Box>
        )}

        {/* Sending state */}
        {message.status === 'sending' && (
          <Box sx={{ mt: 1, px: 1 }}>
            <Typography
              variant="caption"
              sx={{
                fontSize: '11px',
                color: 'text.secondary',
                opacity: 0.7,
                fontStyle: 'italic'
              }}
            >
              กำลังส่ง...
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}