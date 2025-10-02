import { Box, Typography, Card, CardContent, Button, Stack } from '@mui/material'
import { Mic, RadioButtonChecked, Stop, Pause, PlayArrow } from '@mui/icons-material'

interface RecordingState {
  isRecording: boolean
  isPaused: boolean
  duration: number
}

interface AudioRecordingSectionProps {
  recordingState: RecordingState
  onStartRecording: () => void
  onStopRecording: () => void
  onPauseRecording: () => void
  onResumeRecording: () => void
}

export default function AudioRecordingSection({
  recordingState,
  onStartRecording,
  onStopRecording,
  onPauseRecording,
  onResumeRecording
}: AudioRecordingSectionProps) {
  return (
    <Box sx={{ flex: 1, minHeight: '315px' }}>
      <Card sx={{ 
        bgcolor: 'background.paper',
        borderRadius: 3,
        boxShadow: 'none',
        border: '2px solid',
        borderColor: 'divider',
        height: '100%',
        minHeight: '315px',
        transition: 'all 0.2s ease',
        '&:hover': {
          bgcolor: 'rgba(183, 148, 246, 0.1)',
          borderColor: 'primary.main'
        }
      }}>
        <CardContent sx={{ 
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          p: 3,
          '&:last-child': { pb: 3 }
        }}>
          <Mic sx={{ 
            fontSize: 48, 
            color: 'primary.main',
            mb: 2
          }} />
          <Typography variant="h6" sx={{ 
            mb: 1,
            fontWeight: 500,
            color: 'text.primary',
            fontSize: '16px'
          }}>
            บันทึกเสียงสด
          </Typography>
          <Typography variant="body2" sx={{ 
            color: 'text.secondary',
            mb: 2,
            fontSize: '14px'
          }}>
            บันทึกผ่านไมโครโฟน
          </Typography>
          
          {/* Recording Status */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="h4" sx={{ 
              color: 'text.primary',
              fontFamily: 'monospace',
              fontWeight: 500,
              mb: 0.5,
              fontSize: '28px'
            }}>
              {(() => {
                const mins = Math.floor(recordingState.duration / 60)
                const secs = Math.floor(recordingState.duration % 60)
                return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
              })()} 
            </Typography>
            <Typography variant="caption" sx={{ 
              color: recordingState.isRecording ? 'error.main' : 'text.secondary',
              fontSize: '12px'
            }}>
              {recordingState.isRecording ? 
                (recordingState.isPaused ? 'หยุดชั่วคราว' : 'กำลังบันทึก...') : 
                'พร้อมบันทึก'
              }
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.25} justifyContent="center">
            {!recordingState.isRecording ? (
              <Button 
                variant="contained" 
                onClick={onStartRecording}
                sx={{ 
                  bgcolor: '#7c3aed',
                  borderRadius: '50%',
                  color: 'white',
                  boxShadow: 'none',
                  minWidth: 48,
                  width: 48,
                  height: 48,
                  p: 0,
                  '&:hover': { 
                    bgcolor: '#7c3aed',
                    color: 'white',
                    boxShadow: 'none'
                  }
                }}
              >
                <RadioButtonChecked />
              </Button>
            ) : (
              <>
                {recordingState.isPaused ? (
                  <Button 
                    variant="contained" 
                    onClick={onResumeRecording}
                    color="success"
                    sx={{ 
                      borderRadius: '50%',
                      boxShadow: 'none',
                      minWidth: 48,
                      width: 48,
                      height: 48,
                      p: 0,
                      '&:hover': { 
                        boxShadow: 'none'
                      }
                    }}
                  >
                    <PlayArrow />
                  </Button>
                ) : (
                  <Button 
                    variant="contained" 
                    onClick={onPauseRecording}
                    color="warning"
                    sx={{ 
                      borderRadius: '50%',
                      boxShadow: 'none',
                      minWidth: 48,
                      width: 48,
                      height: 48,
                      p: 0,
                      '&:hover': { 
                        boxShadow: 'none'
                      }
                    }}
                  >
                    <Pause />
                  </Button>
                )}
                <Button 
                  variant="contained" 
                  onClick={onStopRecording}
                  color="error"
                  sx={{ 
                    borderRadius: '50%',
                    boxShadow: 'none',
                    minWidth: 48,
                    width: 48,
                    height: 48,
                    p: 0,
                    '&:hover': { 
                      boxShadow: 'none'
                    }
                  }}
                >
                  <Stop />
                </Button>
              </>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}