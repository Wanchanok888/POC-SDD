'use client'

import { useState, useCallback, memo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Box, Tab, Tabs, Paper, Typography, Card, CardContent, Divider, Button, Alert } from '@mui/material'
import { Article, Chat, AutoFixHigh } from '@mui/icons-material'
import ChatSection from './ChatSection'
import { ChatErrorBoundary } from '@/components/ErrorBoundary'
import { ProcessingIndicator } from '@/components/LoadingStates'
import UnifiedChip from '@/components/UnifiedChip'
import { Record } from '@/types/database'
import { UI_CONSTANTS, CONTENT_TAB_STYLES } from '@/constants/ui'
import { recordsKeys } from '@/hooks/useRecords'

interface ContentTabsProps {
  recordId: string
  recordData: Record
}

const ContentTabs = memo(function ContentTabs({ recordId, recordData }: ContentTabsProps) {
  const [activeTab, setActiveTab] = useState(0)

  const handleTabChange = useCallback((_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }, [])

  return (
    <Paper sx={{ 
      height: UI_CONSTANTS.HEIGHT.FULL,
      ...UI_CONSTANTS.FLEX.COLUMN,
      ...UI_CONSTANTS.CARD_STYLE,
      overflow: 'hidden'
    }}>
      {/* Tab Navigation */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange}
          sx={{
            minHeight: UI_CONSTANTS.HEIGHT.TAB_MIN,
            '& .MuiTab-root': {
              fontSize: UI_CONSTANTS.FONT_SIZE.SM,
              minHeight: UI_CONSTANTS.HEIGHT.TAB_MIN,
              textTransform: 'none',
              fontWeight: 500
            }
          }}
        >
          <Tab
            icon={<Article sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="เนื้อหา"
            sx={{ gap: 1 }}
          />
          <Tab
            icon={<Chat sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="สนทนากับ AI"
            sx={{ gap: 1 }}
          />
        </Tabs>
      </Box>

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <Box sx={{ 
          height: UI_CONSTANTS.HEIGHT.FULL,
          p: UI_CONSTANTS.SPACING.MD,
          display: activeTab === 0 ? 'block' : 'none'
        }}>
          <ContentTab recordData={recordData} />
        </Box>
        <Box sx={{ 
          height: UI_CONSTANTS.HEIGHT.FULL,
          display: activeTab === 1 ? 'block' : 'none',
          overflow: 'hidden'
        }}>
          <ChatErrorBoundary>
            <ChatSection recordId={recordId} recordData={recordData} />
          </ChatErrorBoundary>
        </Box>
      </Box>
    </Paper>
  )
})

export default ContentTabs

// Component สำหรับแสดงเนื้อหาใน Content Tab
const ContentTab = memo(function ContentTab({ recordData }: { recordData: Record }) {
  const queryClient = useQueryClient()
  const [isProcessing, setIsProcessing] = useState(false)
  const [processError, setProcessError] = useState<string | null>(null)

  const handleProcessAudio = useCallback(async () => {
    setIsProcessing(true)
    setProcessError(null)

    try {
      // Optimistic update - immediately update status to processing
      queryClient.setQueryData(
        recordsKeys.detail(recordData.id),
        (oldData: Record | undefined) => ({
          ...(oldData || {}),
          processing_status: 'processing',
          processing_progress: 10,
          processing_error: null
        })
      )

      const response = await fetch(`/api/records/${recordData.id}/process-audio`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process audio')
      }

      // Update with actual results on success
      queryClient.setQueryData(
        recordsKeys.detail(recordData.id),
        (oldData: Record | undefined) => ({
          ...(oldData || {}),
          transcript: data.data.transcript,
          transcript_confidence: data.data.confidence,
          transcript_language: data.data.language,
          processing_status: 'completed',
          processing_progress: 100,
          processing_error: null
        })
      )
      
    } catch (error) {
      console.error('Failed to process audio:', error)
      setProcessError(error instanceof Error ? error.message : 'Failed to process audio')
      
      // Revert optimistic update on error
      queryClient.setQueryData(
        recordsKeys.detail(recordData.id),
        (oldData: Record | undefined) => ({
          ...(oldData || {}),
          processing_status: 'error',
          processing_error: error instanceof Error ? error.message : 'Failed to process audio'
        })
      )
    } finally {
      setIsProcessing(false)
    }
  }, [recordData.id, queryClient])
  const formatDate = useCallback((dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }, [])

  const formatDuration = useCallback((seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.floor(seconds % 60)
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }, [])

  return (
    <Box sx={{
      height: UI_CONSTANTS.HEIGHT.FULL,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <Typography variant="h6" sx={{ mb: UI_CONSTANTS.SPACING.LG, fontWeight: 600 }}>
        ข้อมูลการบันทึก
      </Typography>
      
      {/* Basic Info Card */}
      <Card sx={{ 
        mb: UI_CONSTANTS.SPACING.LG,
        ...UI_CONSTANTS.CARD_STYLE,
      }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: UI_CONSTANTS.SPACING.MD, fontSize: UI_CONSTANTS.FONT_SIZE.MD, fontWeight: 600 }}>
            ข้อมูลทั่วไป
          </Typography>
          <Box sx={CONTENT_TAB_STYLES.INFO_GRID}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                วันที่บันทึก:
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {formatDate(recordData.created_at)}
              </Typography>
            </Box>
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                ระยะเวลา:
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {recordData.audio_duration ? formatDuration(recordData.audio_duration) : 'ไม่ระบุ'}
              </Typography>
            </Box>
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                สถานะ:
              </Typography>
              <UnifiedChip
                type={recordData.processing_status || 'pending'}
                size="small"
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Transcript Section */}
      {recordData.transcript && (
        <Card sx={{
          bgcolor: 'action.selected',
          borderRadius: 2,
          boxShadow: 'none',
          border: 'none',
          flex: 1,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <CardContent sx={{ 
            p: 3, 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column', 
            overflow: 'hidden',
            '@media (max-width: 599px)': {
              p: 2
            }
          }}>
            <Typography variant="h6" sx={{ 
              mb: 2, 
              fontSize: '18px', 
              fontWeight: 600, 
              color: 'text.primary',
              '@media (max-width: 599px)': {
                fontSize: '16px',
                mb: 1.5
              }
            }}>
              เนื้อหาการบันทึก
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                fontSize: '14px',
                color: 'text.secondary',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
                overflow: 'auto',
                flex: 1,
                '&::-webkit-scrollbar': {
                  width: '6px',
                  '@media (max-width: 599px)': {
                    width: '4px'
                  }
                },
                '&::-webkit-scrollbar-track': {
                  bgcolor: 'transparent',
                },
                '&::-webkit-scrollbar-thumb': {
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '3px',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.3)',
                  }
                }
              }}
            >
              {recordData.transcript}
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!recordData.transcript && (
        <Card sx={{ 
          bgcolor: 'background.paper',
          borderRadius: 3,
          boxShadow: 'none',
          border: '2px solid',
          borderColor: 'divider',
        }}>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px', mb: 2 }}>
              ยังไม่มีเนื้อหาการบันทึก
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 3, display: 'block' }}>
              กดปุ่มด้านล่างเพื่อประมวลผลไฟล์เสียง
            </Typography>
            
            {processError && (
              <Alert severity="error" sx={{ mb: 2, textAlign: 'left' }}>
                {processError}
                {processError.includes('timeout') && (
                  <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                    ปัญหา: OpenAI API Key ไม่ทำงาน กรุณาตรวจสอบการตั้งค่า
                  </Typography>
                )}
              </Alert>
            )}

            {isProcessing ? (
              <ProcessingIndicator message="กำลังประมวลผลไฟล์เสียง..." />
            ) : (
              <Button
                variant="contained"
                onClick={handleProcessAudio}
                disabled={!recordData.audio_url}
                startIcon={<AutoFixHigh />}
                sx={{ 
                  textTransform: 'none',
                  fontSize: UI_CONSTANTS.FONT_SIZE.SM,
                  py: UI_CONSTANTS.SPACING.SM,
                  px: UI_CONSTANTS.SPACING.LG
                }}
              >
                ประมวลผลเสียงเป็นข้อความ
              </Button>
            )}
            
            {!recordData.audio_url && (
              <Typography variant="caption" color="error" sx={{ mt: 2, display: 'block' }}>
                ไม่พบไฟล์เสียง กรุณาอัปโหลดไฟล์เสียงก่อน
              </Typography>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  )
})