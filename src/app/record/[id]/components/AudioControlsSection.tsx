import { Box, Typography, Card, CardContent, Button, Stack } from '@mui/material'
import { Delete, GraphicEq } from '@mui/icons-material'
import { AudioFile as AudioFileType } from '@/services/audioImport'

interface AudioControlsSectionProps {
  activeAudioFile: AudioFileType | null
  hasExistingAudio: boolean
  audioFile: AudioFileType | null
  recordedAudio: AudioFileType | null
  isRemoving: boolean
  recordData?: {
    audio_url?: string | null
    audio_filename?: string | null
    audio_size?: number | null
    audio_type?: string | null
  }
  onClearAudio: () => void
  onClearRecording: () => void
  onRemoveAudio: () => void
}

export default function AudioControlsSection({
  activeAudioFile,
  hasExistingAudio,
  audioFile,
  recordedAudio,
  isRemoving,
  recordData,
  onClearAudio,
  onClearRecording,
  onRemoveAudio
}: AudioControlsSectionProps) {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  if (!activeAudioFile && !hasExistingAudio) {
    return (
      <Box sx={{ flex: 1, minHeight: '315px' }}>
        <Card sx={{ 
          bgcolor: 'background.paper',
          borderRadius: 3,
          boxShadow: 'none',
          border: '2px dashed',
          borderColor: 'divider',
          height: '100%',
          minHeight: '315px',
          transition: 'all 0.3s ease',
          opacity: 1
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
            <GraphicEq sx={{ 
              fontSize: 64, 
              color: 'text.disabled',
              mb: 2,
              opacity: 0.5
            }} />
            <Typography variant="h6" sx={{ 
              mb: 1,
              fontWeight: 500,
              color: 'text.secondary',
              fontSize: '16px'
            }}>
              ยังไม่มีไฟล์เสียง
            </Typography>
            <Typography variant="body2" sx={{ 
              color: 'text.secondary',
              fontSize: '14px',
              mb: 2,
              maxWidth: '200px',
              lineHeight: 1.5
            }}>
              อัปโหลดไฟล์หรือบันทึกเสียงเพื่อเริ่มต้นใช้งาน
            </Typography>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return (
    <Box sx={{ flex: 1, minHeight: '315px' }}>
      <Card sx={{ 
        bgcolor: 'background.paper',
        borderRadius: 3,
        boxShadow: 'none',
        border: '2px solid',
        borderColor: 'success.main',
        height: '100%',
        minHeight: '315px',
        transition: 'all 0.3s ease',
        opacity: 1
      }}>
        <CardContent sx={{ 
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          p: 3,
          overflow: 'hidden',
          '&:last-child': { pb: 3 }
        }}>
          <Typography variant="h6" sx={{ 
            mb: 2,
            fontWeight: 500,
            color: 'text.primary',
            fontSize: '16px'
          }}>
            การควบคุมเสียง
          </Typography>
          
          {/* File Info */}
          <Box sx={{ mb: 2, textAlign: 'center' }}>
            <Typography variant="body1" sx={{ 
              fontWeight: 500,
              color: 'text.primary',
              fontSize: '14px',
              mb: 0.5
            }}>
              {activeAudioFile?.name || recordData?.audio_filename || 'ไฟล์เสียง'}
            </Typography>
            <Typography variant="body2" sx={{ 
              color: 'text.secondary',
              fontSize: '12px',
              mb: 0.5
            }}>
              {formatFileSize(activeAudioFile?.size || recordData?.audio_size || 0)}
            </Typography>
          </Box>
          
          <audio controls style={{ marginBottom: '16px', width: '100%', maxWidth: '280px', minWidth: '200px' }}>
            <source src={activeAudioFile?.url || recordData?.audio_url || ''} type={activeAudioFile?.file.type || recordData?.audio_type || ''} />
            เบราว์เซอร์ไม่รองรับการเล่นเสียง
          </audio>
          
          <Stack direction="row" spacing={1.25} justifyContent="center">
            {audioFile && (
              <Button 
                variant="outlined" 
                startIcon={<Delete />}
                onClick={onClearAudio}
                sx={{ 
                  textTransform: 'none',
                  borderRadius: 2,
                  fontSize: '14px'
                }}
              >
                ลบไฟล์นำเข้า
              </Button>
            )}
            {recordedAudio && (
              <Button 
                variant="outlined" 
                startIcon={<Delete />}
                onClick={onClearRecording}
                sx={{ 
                  textTransform: 'none',
                  borderRadius: 2,
                  fontSize: '14px'
                }}
              >
                ลบการบันทึก
              </Button>
            )}
            {hasExistingAudio && !activeAudioFile && (
              <Button 
                variant="outlined" 
                startIcon={<Delete />}
                onClick={onRemoveAudio}
                disabled={isRemoving}
                sx={{ 
                  textTransform: 'none',
                  borderRadius: 2,
                  fontSize: '14px'
                }}
              >
                {isRemoving ? 'กำลังลบ...' : 'ลบไฟล์เสียง'}
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}