'use client'

import { Box, Typography, Chip, Paper, IconButton, Tooltip } from '@mui/material'
import { 
  Summarize, 
  Analytics, 
  Info, 
  Link,
  Refresh 
} from '@mui/icons-material'
import { SuggestedQuestion } from '@/types/chat'

interface SuggestedQuestionsProps {
  questions: SuggestedQuestion[]
  onQuestionSelect: (question: string) => void
  isProcessing: boolean
  onRefreshSummary?: () => void
  isRefreshing?: boolean
}

const categoryIcons = {
  summary: Summarize,
  analysis: Analytics,
  details: Info,
  related: Link
}

const categoryColors = {
  summary: 'primary',
  analysis: 'secondary', 
  details: 'info',
  related: 'warning'
} as const

const categoryLabels = {
  summary: 'สรุป',
  analysis: 'วิเคราะห์',
  details: 'รายละเอียด',
  related: 'เกี่ยวข้อง'
}

export default function SuggestedQuestions({ 
  questions, 
  onQuestionSelect, 
  isProcessing,
  onRefreshSummary,
  isRefreshing = false
}: SuggestedQuestionsProps) {
  if (!questions || questions.length === 0) {
    return null
  }

  const handleQuestionClick = (question: string) => {
    if (isProcessing) return
    onQuestionSelect(question)
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography 
          variant="body2" 
          color="text.secondary" 
          sx={{ fontSize: '14px' }}
        >
          คำถามที่แนะนำ:
        </Typography>
        {onRefreshSummary && (
          <Tooltip title="สร้างคำถามใหม่">
            <IconButton
              onClick={onRefreshSummary}
              disabled={isRefreshing || isProcessing}
              size="small"
              sx={{ 
                color: 'text.secondary',
                '&:hover': { color: 'primary.main' },
                '&.Mui-disabled': { color: 'action.disabled' }
              }}
            >
              <Refresh 
                sx={{ 
                  fontSize: 16,
                  animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
                  '@keyframes spin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' }
                  }
                }} 
              />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {questions
          .sort((a, b) => a.order - b.order)
          .map((question, index) => {
            const IconComponent = categoryIcons[question.category] || Info
            const color = categoryColors[question.category] || 'primary'
            const categoryLabel = categoryLabels[question.category] || question.category

            return (
              <Paper
                key={index}
                onClick={() => handleQuestionClick(question.question)}
                sx={{
                  p: 2,
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  transition: 'all 0.2s ease',
                  opacity: isProcessing ? 0.6 : 1,
                  '&:hover': {
                    borderColor: isProcessing ? 'divider' : 'grey.600',
                    bgcolor: isProcessing ? 'background.paper' : 'action.selected'
                  }
                }}
                elevation={0}
              >
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: 1.5 
                }}>
                  {/* Category icon */}
                  <Box sx={{
                    p: 0.5,
                    borderRadius: 1,
                    bgcolor: `${color}.light`,
                    color: `${color}.main`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: 32,
                    height: 32
                  }}>
                    <IconComponent sx={{ fontSize: 16 }} />
                  </Box>

                  {/* Question content */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 1, 
                      mb: 1 
                    }}>
                      <Chip
                        label={categoryLabel}
                        size="small"
                        variant="outlined"
                        color={color}
                        sx={{
                          fontSize: '11px',
                          height: 20,
                          fontWeight: 500
                        }}
                      />
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: '14px',
                        lineHeight: 1.4,
                        color: 'text.primary',
                        wordWrap: 'break-word'
                      }}
                    >
                      {question.question}
                    </Typography>

                    {/* Description if available */}
                    {question.description && (
                      <Typography
                        variant="caption"
                        sx={{
                          fontSize: '12px',
                          color: 'text.secondary',
                          mt: 0.5,
                          display: 'block',
                          lineHeight: 1.3
                        }}
                      >
                        {question.description}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Paper>
            )
          })}
      </Box>

      {/* Processing indicator */}
      {isProcessing && (
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          mt: 2,
          p: 1
        }}>
          <Typography
            variant="body2"
            sx={{
              fontSize: '14px',
              color: 'text.secondary',
              fontStyle: 'italic'
            }}
          >
            กำลังประมวลผลคำถาม...
          </Typography>
        </Box>
      )}
    </Box>
  )
}