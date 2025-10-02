'use client'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box
} from '@mui/material'
import { Warning } from '@mui/icons-material'
import { COLORS, TYPOGRAPHY, SPACING } from '../../../constants/styles'

interface DeleteConfirmModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  recordTitle: string
  isDeleting?: boolean
}

export default function DeleteConfirmModal({
  open,
  onClose,
  onConfirm,
  recordTitle,
  isDeleting = false
}: DeleteConfirmModalProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      sx={{
        '& .MuiDialog-container': {
          alignItems: 'flex-start',
          paddingTop: '10vh'
        },
        '& .MuiDialog-paper': {
          borderRadius: 3,
          width: 440,
          minHeight: 'auto',
          maxHeight: 'auto',
          margin: 0
        }
      }}
    >
      <DialogTitle sx={{ 
        fontSize: TYPOGRAPHY.fontSize.title, 
        fontWeight: 600, 
        pb: SPACING.gap.small, 
        px: 3, 
        pt: 3,
        display: 'flex', 
        alignItems: 'center', 
        gap: 1.5
      }}>
        <Warning sx={{ color: 'warning.main', fontSize: 24 }} />
        Confirm Delete
      </DialogTitle>
      
      <DialogContent sx={{ 
        pb: SPACING.gap.large, 
        px: 3, 
        pt: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: SPACING.gap.medium
      }}>
        <Typography sx={{ 
          fontSize: TYPOGRAPHY.fontSize.body, 
          color: 'text.secondary'
        }}>
          Are you sure you want to delete this record?
        </Typography>
        <Box sx={{ 
          p: 2, 
          bgcolor: COLORS.background.light, 
          borderRadius: SPACING.borderRadius,
          border: '1px solid',
          borderColor: COLORS.border
        }}>
          <Typography sx={{ 
            fontSize: TYPOGRAPHY.fontSize.body, 
            fontWeight: 500,
            color: COLORS.text.primary
          }}>
            &quot;{recordTitle}&quot;
          </Typography>
        </Box>
        <Typography sx={{ 
          fontSize: TYPOGRAPHY.fontSize.body, 
          color: 'error.main',
          fontWeight: 500
        }}>
          This action cannot be undone.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ 
        px: 3, 
        pb: 3, 
        gap: 0.5, 
        justifyContent: 'flex-end',
        pt: 0
      }}>
        <Button
          onClick={onClose}
          variant="outlined"
          size="small"
          disabled={isDeleting}
          sx={{ 
            fontSize: TYPOGRAPHY.fontSize.body,
            minWidth: 72,
            borderRadius: SPACING.borderRadius,
            px: 2.5,
            borderColor: COLORS.border,
            color: COLORS.text.secondary,
            textTransform: 'none',
            '&:hover': { 
              borderColor: COLORS.hover.border, 
              bgcolor: COLORS.hover.background, 
              color: COLORS.hover.primary 
            }
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          size="small"
          disabled={isDeleting}
          sx={{ 
            fontSize: TYPOGRAPHY.fontSize.body,
            minWidth: 72,
            borderRadius: SPACING.borderRadius,
            px: 2.5,
            bgcolor: 'error.main',
            textTransform: 'none',
            color: 'error.contrastText',
            boxShadow: 'none',
            '&:hover': { 
              bgcolor: 'error.dark',
              color: 'error.contrastText',
              boxShadow: 'none'
            },
            '&:disabled': {
              bgcolor: COLORS.border,
              color: COLORS.text.muted
            }
          }}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}