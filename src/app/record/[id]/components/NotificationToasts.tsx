import { Snackbar } from '@mui/material'
import { AUDIO_SUCCESS_MESSAGES } from '@/constants/audio'

interface NotificationToastsProps {
  hasError: boolean
  errorMessage?: string
  showImportError: boolean
  showRecordingError: boolean
  isUploadSuccess: boolean
  isUploadPending: boolean
  isRemoveSuccess: boolean
  onHideImportError: () => void
  onHideRecordingError: () => void
  onResetUploadMutation: () => void
  onResetRemoveMutation: () => void
}

export default function NotificationToasts({
  hasError,
  errorMessage,
  showImportError,
  showRecordingError,
  isUploadSuccess,
  isUploadPending,
  isRemoveSuccess,
  onHideImportError,
  onHideRecordingError,
  onResetUploadMutation,
  onResetRemoveMutation
}: NotificationToastsProps) {
  return (
    <>
      {/* Error Notifications */}
      <Snackbar
        open={hasError}
        autoHideDuration={6000}
        onClose={() => {
          if (showImportError) onHideImportError()
          if (showRecordingError) onHideRecordingError()
        }}
        message={errorMessage}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            backgroundColor: 'error.main',
            color: 'error.contrastText',
            fontSize: '14px'
          }
        }}
      />
      
      {/* Success notification for upload completion */}
      <Snackbar
        open={isUploadSuccess && !isUploadPending}
        autoHideDuration={3000}
        onClose={onResetUploadMutation}
        message={AUDIO_SUCCESS_MESSAGES.UPLOAD_SUCCESS}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            backgroundColor: 'success.main',
            color: 'success.contrastText',
            fontSize: '14px'
          }
        }}
      />
      
      {/* Success notification for removal */}
      <Snackbar
        open={isRemoveSuccess}
        autoHideDuration={3000}
        onClose={onResetRemoveMutation}
        message={AUDIO_SUCCESS_MESSAGES.DELETE_SUCCESS}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            backgroundColor: 'success.main',
            color: 'success.contrastText',
            fontSize: '14px'
          }
        }}
      />
    </>
  )
}