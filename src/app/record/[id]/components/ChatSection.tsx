'use client'

import { Box, Paper, Typography, Alert, IconButton } from '@mui/material'
import { Clear } from '@mui/icons-material'
import { useChat } from '@/hooks/useChat'
import { Record } from '@/types/database'
import { useQueryClient } from '@tanstack/react-query'
import MessageBubble from './MessageBubble'
import ChatInput from './ChatInput'
import SuggestedQuestions from './SuggestedQuestions'
import ChatLoadingStates from './ChatLoadingStates'
import ClearHistoryModal from './ClearHistoryModal'
import { useEffect, useRef, useState } from 'react'

interface ChatSectionProps {
  recordId: string
  recordData: Record
  onRefreshSummary?: () => void
}

export default function ChatSection({ recordId, recordData, onRefreshSummary }: ChatSectionProps) {
  const transcript = recordData.transcript || ''
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const queryClient = useQueryClient()

  const {
    messages,
    sendMessage,
    isSending,
    clearHistory,
    isClearing,
    summaryData,
    summaryLoading,
    processSuggestion,
    isProcessing,
    currentMessage,
    handleMessageChange,
    clearCurrentMessage,
    showSuggestions,
    messagesEndRef,
    scrollToBottom
  } = useChat(recordId, transcript)

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleSendMessage = (message: string) => {
    if (!message.trim() || isSending) return
    
    try {
      sendMessage({ message: message.trim(), context: transcript })
      clearCurrentMessage()
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  const handleSuggestedQuestion = (question: string) => {
    if (isProcessing) return
    
    try {
      processSuggestion({ question, context: transcript })
    } catch (error) {
      console.error('Failed to process suggested question:', error)
    }
  }

  const handleClearHistory = () => {
    if (isClearing) return
    setIsModalOpen(true)
  }

  const handleConfirmClear = () => {
    try {
      clearHistory()
      setIsModalOpen(false)
    } catch (error) {
      console.error('Failed to clear chat history:', error)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  const handleRefreshSummary = async () => {
    if (isRefreshing || !transcript) return
    
    setIsRefreshing(true)
    try {
      // Force regenerate summary by calling API directly with forceRefresh flag
      await fetch('/api/chat/summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transcript,
          recordId,
          forceRefresh: true
        })
      })
      
      // Invalidate React Query cache to trigger refetch
      await queryClient.invalidateQueries({ 
        queryKey: ['initial-summary', recordId, transcript] 
      })
      
      // Call parent callback if provided
      if (onRefreshSummary) {
        onRefreshSummary()
      }
    } catch (error) {
      console.error('Failed to refresh summary:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  // Show error if no transcript available
  if (!transcript) {
    return (
      <Paper sx={{ p: 3, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Alert severity="info" sx={{ textAlign: 'center' }}>
          <Typography variant="body1" sx={{ mb: 1 }}>
            ไม่พบเนื้อหาสำหรับการสนทนา
          </Typography>
          <Typography variant="body2" color="text.secondary">
            กรุณาอัปโหลดไฟล์เสียงและรอการประมวลผลเสร็จสิ้นก่อน
          </Typography>
        </Alert>
      </Paper>
    )
  }

  return (
    <Box sx={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      bgcolor: 'background.paper'
    }}>
      {/* Header */}
      <Box sx={{ 
        p: 2, 
        borderBottom: 1, 
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          สนทนากับ AI
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          {/* Clear history button */}
          {messages.length > 0 && (
            <IconButton
              onClick={handleClearHistory}
              disabled={isClearing}
              size="small"
              sx={{
                '&:hover': {
                  bgcolor: 'error.light',
                  color: 'error.main'
                }
              }}
            >
              <Clear sx={{ fontSize: 18 }} />
            </IconButton>
          )}
        </Box>
      </Box>

      {/* Messages Area */}
      <Box 
        ref={scrollContainerRef}
        sx={{ 
          flex: 1, 
          overflow: 'auto',
          p: 2,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Initial Summary and Suggestions */}
        {showSuggestions && summaryData && (
          <Box sx={{ mb: 3 }}>
            {/* Summary */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: '14px' }}>
                บทสรุปเนื้อหา:
              </Typography>
              <Box sx={{ 
                bgcolor: 'action.selected',
                borderRadius: 2,
                boxShadow: 'none',
                border: 'none',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <Box sx={{ 
                  p: 3, 
                  display: 'flex', 
                  flexDirection: 'column',
                  '@media (max-width: 599px)': {
                    p: 2
                  }
                }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontSize: '14px',
                      color: 'text.secondary',
                      lineHeight: 1.5,
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    {summaryData.summary}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Suggested Questions */}
            <SuggestedQuestions
              questions={summaryData.suggested_questions}
              onQuestionSelect={handleSuggestedQuestion}
              isProcessing={isProcessing}
              onRefreshSummary={handleRefreshSummary}
              isRefreshing={isRefreshing}
            />
          </Box>
        )}

        {/* Loading state for initial summary */}
        {showSuggestions && summaryLoading && (
          <ChatLoadingStates type="summary" />
        )}

        {/* Chat Messages */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
            />
          ))}

          {/* Typing indicator */}
          {(isSending || isProcessing) && (
            <ChatLoadingStates type="typing" />
          )}
        </Box>

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />
      </Box>


      {/* Input Area */}
      <Box sx={{ borderTop: 1, borderColor: 'divider' }}>
        <ChatInput
          value={currentMessage}
          onChange={handleMessageChange}
          onSend={handleSendMessage}
          disabled={isSending || isProcessing}
          placeholder="พิมพ์คำถามของคุณ..."
        />
      </Box>

      {/* Clear History Modal */}
      <ClearHistoryModal
        open={isModalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirmClear}
        isClearing={isClearing}
      />

      {/* Global CSS for pulse animation */}
      <style jsx global>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </Box>
  )
}