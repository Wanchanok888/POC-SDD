'use client'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography
} from '@mui/material'
import { Warning } from '@mui/icons-material'
import { COLORS, TYPOGRAPHY, SPACING } from '../../../constants/styles'

interface ClearHistoryModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  isClearing?: boolean
}

export default function ClearHistoryModal({
  open,
  onClose,
  onConfirm,
  isClearing = false
}: ClearHistoryModalProps) {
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
        ลบประวัติการสนทนา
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
          คุณแน่ใจหรือไม่ที่จะลบประวัติการสนทนาทั้งหมด?
        </Typography>
        <Typography sx={{ 
          fontSize: TYPOGRAPHY.fontSize.body, 
          color: 'error.main',
          fontWeight: 500
        }}>
          การกระทำนี้ไม่สามารถย้อนกลับได้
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
          disabled={isClearing}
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
          ยกเลิก
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          size="small"
          disabled={isClearing}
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
          {isClearing ? 'กำลังลบ...' : 'ลบประวัติ'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}