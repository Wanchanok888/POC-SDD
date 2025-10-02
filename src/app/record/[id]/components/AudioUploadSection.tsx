import { Box, Typography, Card, CardContent, Button, LinearProgress } from '@mui/material'
import { CloudUpload, AudioFile, FileUpload } from '@mui/icons-material'
import { AudioFile as AudioFileType } from '@/services/audioImport'

interface AudioUploadSectionProps {
  audioFile: AudioFileType | null
  hasExistingAudio: boolean
  isDragOver: boolean
  isLoading: boolean
  isUploading: boolean
  uploadProgress: number
  isUploadError: boolean
  recordData?: {
    audio_filename?: string | null
    audio_size?: number | null
    audio_duration?: number | null
  }
  onFileInputClick: () => void
  onDrop: (e: React.DragEvent) => void
  onDragOver: (e: React.DragEvent) => void
  onDragLeave: (e: React.DragEvent) => void
  onRetryUpload: () => void
}

export default function AudioUploadSection({
  audioFile,
  hasExistingAudio,
  isDragOver,
  isLoading,
  isUploading,
  uploadProgress,
  isUploadError,
  recordData,
  onFileInputClick,
  onDrop,
  onDragOver,
  onDragLeave,
  onRetryUpload
}: AudioUploadSectionProps) {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDuration = (seconds: number) => {
    if (!seconds || seconds === 0 || !isFinite(seconds) || isNaN(seconds)) {
      return '--:--'
    }
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const activeAudioFile = audioFile

  return (
    <Box sx={{ flex: 1, minHeight: '315px' }}>
      <Card sx={{ 
        bgcolor: 'background.paper',
        borderRadius: 3,
        boxShadow: 'none',
        border: '2px dashed',
        borderColor: audioFile ? 'success.main' : 'divider',
        backgroundColor: isDragOver ? 'rgba(183, 148, 246, 0.1)' : 'background.paper',
        height: '100%',
        minHeight: '315px',
        width: '100%',
        cursor: activeAudioFile ? 'default' : 'pointer',
        transition: 'all 0.3s ease',
        opacity: 1,
        transform: isDragOver && !activeAudioFile ? 'scale(1.02)' : 'scale(1)',
        '&:hover': activeAudioFile ? {} : {
          borderColor: 'primary.main',
          backgroundColor: 'rgba(183, 148, 246, 0.1)',
          transform: 'scale(1.01)'
        }
      }}
      onClick={!activeAudioFile && !hasExistingAudio ? onFileInputClick : undefined}
      onDrop={!activeAudioFile && !hasExistingAudio ? onDrop : undefined}
      onDragOver={!activeAudioFile && !hasExistingAudio ? onDragOver : undefined}
      onDragLeave={!activeAudioFile && !hasExistingAudio ? onDragLeave : undefined}
      >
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
          {/* Icon - Always present */}
          {isLoading || isUploading ? (
            <Box sx={{ width: '100%', mb: 2 }}>
              <LinearProgress 
                variant={isUploading ? "determinate" : "indeterminate"}
                value={uploadProgress} 
              />
            </Box>
          ) : audioFile || hasExistingAudio ? (
            <AudioFile sx={{ 
              fontSize: 48, 
              color: 'success.main',
              mb: 2
            }} />
          ) : (
            <CloudUpload sx={{ 
              fontSize: 48, 
              color: 'primary.main',
              mb: 2
            }} />
          )}
          
          {/* Title - Always present */}
          <Typography variant="h6" sx={{ 
            mb: 1,
            fontWeight: 500,
            color: 'text.primary',
            fontSize: '16px'
          }}>
            {isLoading ? 'กำลังโหลดไฟล์...' : 
             isUploading ? 'กำลังอัปโหลด...' :
             activeAudioFile ? activeAudioFile.name : 
             hasExistingAudio ? recordData?.audio_filename || 'ไฟล์เสียง' :
             'อัปโหลดไฟล์เสียง'}
          </Typography>
          
          {/* Description - Always present */}
          <Typography variant="body2" sx={{ 
            color: 'text.secondary',
            mb: activeAudioFile || hasExistingAudio ? 1 : 2,
            fontSize: '14px'
          }}>
            {isUploading ? `กำลังอัปโหลด ${uploadProgress}%` :
             activeAudioFile ? formatFileSize(activeAudioFile.size) : 
             hasExistingAudio ? formatFileSize(recordData?.audio_size || 0) :
             'ลากและวางไฟล์เสียง หรือคลิก'}
          </Typography>
          
          {/* Duration - Conditional */}
          {(audioFile?.duration || recordData?.audio_duration) && (
            <Typography variant="body2" sx={{ 
              color: 'text.secondary',
              mb: 2,
              fontSize: '14px'
            }}>
              ระยะเวลา: {formatDuration(audioFile?.duration || recordData?.audio_duration || 0)}
            </Typography>
          )}
          
          {/* File format info - Only when no file */}
          {!activeAudioFile && !hasExistingAudio && !isLoading && !isUploading && (
            <Typography variant="caption" sx={{ 
              color: 'text.secondary',
              fontSize: '12px',
              mb: 2
            }}>
              MP3, WAV, M4A (ไม่เกิน 50MB)
            </Typography>
          )}
          
          {/* Button - Only when no file and not loading */}
          {!activeAudioFile && !hasExistingAudio && !isLoading && !isUploading && (
            <Button
              variant="contained"
              startIcon={<FileUpload />}
              sx={{ fontSize: '14px' }}
            >
              เลือกไฟล์
            </Button>
          )}
          
          {/* Retry button for failed uploads */}
          {isUploadError && activeAudioFile && (
            <Button
              variant="contained"
              color="error"
              startIcon={<FileUpload />}
              onClick={onRetryUpload}
              sx={{ fontSize: '14px', mt: 1 }}
            >
              ลองอัปโหลดอีกครั้ง
            </Button>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}