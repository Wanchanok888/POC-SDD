'use client'

import { Box, Typography, Skeleton, Paper } from '@mui/material'

interface ChatLoadingStatesProps {
  type: 'typing' | 'summary' | 'history' | 'processing'
}

export default function ChatLoadingStates({ type }: ChatLoadingStatesProps) {
  switch (type) {
    case 'typing':
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-start',
            mb: 0.75
          }}
        >
          <Paper
            sx={{
              p: 1,
              px: 1.25,
              bgcolor: 'transparent',
              border: 1,
              borderColor: 'grey.400',
              borderRadius: 1.5,
              borderTopLeftRadius: 0.5,
              boxShadow: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
            }}
          >
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {[0, 1, 2].map((i) => (
                <Box
                  key={i}
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    bgcolor: 'text.disabled',
                    animation: `typingDot 1.4s infinite ease-in-out`,
                    animationDelay: `${i * 0.2}s`
                  }}
                />
              ))}
            </Box>
            <Typography
              variant="body2"
              sx={{
                fontSize: '11px',
                color: 'text.primary',
                fontStyle: 'italic',
                ml: 0.5
              }}
            >
              AI กำลังคิด...
            </Typography>

            <style jsx>{`
              @keyframes typingDot {
                0%, 80%, 100% {
                  transform: scale(0.8);
                  opacity: 0.5;
                }
                40% {
                  transform: scale(1);
                  opacity: 1;
                }
              }
            `}</style>
          </Paper>
        </Box>
      )

    case 'summary':
      return (
        <Box sx={{ mb: 3 }}>
          {/* Summary loading */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontSize: '14px' }}>
              กำลังสร้างบทสรุป...
            </Typography>
            <Paper sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Skeleton variant="text" width="100%" height={20} />
              <Skeleton variant="text" width="90%" height={20} />
              <Skeleton variant="text" width="75%" height={20} />
            </Paper>
          </Box>

          {/* Questions loading */}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontSize: '14px' }}>
            กำลังสร้างคำถามแนะนำ...
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {[0, 1, 2].map((i) => (
              <Paper
                key={i}
                sx={{
                  p: 2,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2
                }}
                elevation={0}
              >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                  <Skeleton variant="circular" width={32} height={32} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width={80} height={16} sx={{ mb: 1 }} />
                    <Skeleton variant="text" width="100%" height={20} />
                    <Skeleton variant="text" width="70%" height={20} />
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>
        </Box>
      )

    case 'history':
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* User message skeleton */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Box sx={{ maxWidth: '85%' }}>
              <Skeleton
                variant="rectangular"
                width={200}
                height={60}
                sx={{ borderRadius: 2, mb: 0.5 }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 1 }}>
                <Skeleton variant="text" width={60} height={14} />
              </Box>
            </Box>
          </Box>

          {/* AI message skeleton */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
            <Box sx={{ maxWidth: '85%' }}>
              <Skeleton
                variant="rectangular"
                width={250}
                height={80}
                sx={{ borderRadius: 2, mb: 0.5 }}
              />
              <Box sx={{ display: 'flex', gap: 1, px: 1 }}>
                <Skeleton variant="text" width={60} height={14} />
                <Skeleton variant="text" width={40} height={14} />
              </Box>
            </Box>
          </Box>
        </Box>
      )

    case 'processing':
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 4
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: 3,
              borderColor: 'primary.light',
              borderTopColor: 'primary.main',
              animation: 'spin 1s linear infinite',
              mb: 2
            }}
          />
          <Typography
            variant="body2"
            sx={{
              fontSize: '14px',
              color: 'text.secondary',
              textAlign: 'center'
            }}
          >
            กำลังประมวลผล...
          </Typography>

          <style jsx>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </Box>
      )

    default:
      return null
  }
}
