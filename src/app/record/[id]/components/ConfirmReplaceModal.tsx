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
import { COLORS, TYPOGRAPHY, SPACING } from '@/app/constants/styles'

interface ConfirmReplaceModalProps {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmReplaceModal({
  open,
  onConfirm,
  onCancel
}: ConfirmReplaceModalProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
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
        textAlign: 'center'
      }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          mb: 1
        }}>
          <Warning sx={{ 
            fontSize: 40, 
            color: 'warning.main',
            mr: 1 
          }} />
        </Box>
        ยืนยันการแทนที่ไฟล์เสียง
      </DialogTitle>
      
      <DialogContent sx={{ 
        pb: SPACING.gap.large, 
        px: 3, 
        pt: 0,
        textAlign: 'center'
      }}>
        <Typography variant="body1" sx={{ 
          color: 'text.primary',
          mb: 2,
          fontSize: TYPOGRAPHY.fontSize.body
        }}>
          คุณมีไฟล์เสียงอยู่แล้ว การบันทึกใหม่จะแทนที่ไฟล์เสียงเดิม
        </Typography>
        <Typography variant="body2" sx={{ 
          color: 'text.secondary',
          fontSize: TYPOGRAPHY.fontSize.body
        }}>
          คุณต้องการดำเนินการต่อหรือไม่?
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
          onClick={onCancel}
          variant="outlined"
          size="small"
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
          color="warning"
          sx={{ 
            fontSize: TYPOGRAPHY.fontSize.body,
            minWidth: 72,
            borderRadius: SPACING.borderRadius,
            px: 2.5,
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none'
            }
          }}
        >
          แทนที่
        </Button>
      </DialogActions>
    </Dialog>
  )
}