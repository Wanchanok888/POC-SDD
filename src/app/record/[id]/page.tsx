'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Box, Typography, Alert, IconButton, Popover, MenuItem, ListItemIcon, ListItemText } from '@mui/material'
import { MoreVert, Delete } from '@mui/icons-material'
import { TYPOGRAPHY, SPACING } from '../../constants/styles'
import RecordInfoCard from './components/RecordInfoCard'
import ContentTabs from './components/ContentTabs'
import TagChip, { type TagType } from '@/components/TagChip'
import DeleteConfirmModal from './components/DeleteConfirmModal'
import { TopBarSkeleton, RecordInfoCardSkeleton, RecordContentCardSkeleton } from './components/LoadingSkeleton'
import { useRecord, useUpdateRecord, useDeleteRecord } from '@/hooks/useRecords'

export default function RecordDetailPage() {
  const params = useParams()
  const router = useRouter()
  const recordId = params.id as string
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)
  
  const { data: record, isLoading, error } = useRecord(recordId)
  const updateRecordMutation = useUpdateRecord()
  const deleteRecordMutation = useDeleteRecord()

  const handleTagChange = (newTag: TagType) => {
    if (record) {
      updateRecordMutation.mutate({
        id: record.id,
        updates: { tag: newTag }
      })
    }
  }

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleDeleteClick = () => {
    setDeleteModalOpen(true)
    setAnchorEl(null)
  }

  const handleDeleteConfirm = () => {
    if (record) {
      deleteRecordMutation.mutate(record.id, {
        onSuccess: () => {
          setDeleteModalOpen(false)
          router.push('/')
        },
        onError: (error) => {
          console.error('Failed to delete record:', error)
        }
      })
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false)
  }


  // Show error state if there's an error
  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          Failed to load record: {error.message}
        </Alert>
      </Box>
    )
  }

  // Show "not found" only if loading is complete and no record exists
  if (!isLoading && !record) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="info">
          Record not found
        </Alert>
      </Box>
    )
  }

  // Show skeleton loading while data is being fetched
  if (isLoading || !record) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', mt: { xs: -2, sm: -3 } }}>
        <TopBarSkeleton />
        <Box sx={{ 
          p: 3, 
          maxWidth: 1200, 
          margin: '0 auto',
          display: 'flex',
          gap: SPACING.gap.large,
          width: '100%',
          flexDirection: { xs: 'column', md: 'row' }
        }}>
          <Box sx={{ flex: { xs: 1, md: '0 0 40%' }, minHeight: '575px' }}>
            <RecordInfoCardSkeleton />
          </Box>
          <Box sx={{ flex: { xs: 1, md: '0 0 59%' }, minHeight: '575px' }}>
            <RecordContentCardSkeleton />
          </Box>
        </Box>
      </Box>
    )
  }

  // Show actual content when data is loaded
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', mt: { xs: -2, sm: -3 } }}>
      {/* Top Bar */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: 3,
        py: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        position: 'sticky',
        top: 0,
        mx: { xs: -2, sm: -3 }, // Negative margin to break out of content padding
        zIndex: 1
      }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: record.icon_color,
            fontSize: '16px'
          }}
        >
          {record.icon}
        </Box>
        <Typography
          variant="h6"
          sx={{
            fontSize: TYPOGRAPHY.fontSize.title,
            fontWeight: 600,
            color: 'text.primary',
            flexGrow: 1
          }}
        >
          {record.title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* แท็กสำหรับหน้าจอใหญ่ */}
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
            {(['Important', 'Urgent', 'Not Urgent'] as TagType[]).map((tag) => (
              <Box
                key={tag}
                onClick={() => handleTagChange(tag)}
                sx={{
                  cursor: 'pointer',
                  opacity: record.tag === tag ? 1 : 0.5,
                  transition: 'opacity 0.2s ease',
                  '&:hover': {
                    opacity: record.tag === tag ? 1 : 0.8
                  }
                }}
              >
                <TagChip tag={tag} />
              </Box>
            ))}
          </Box>
          <IconButton
            onClick={handleMenuClick}
            sx={{
              width: 30,
              height: 30,
              color: 'text.secondary',
              ml: 1,
              '&:hover': {
                bgcolor: 'action.hover'
              }
            }}
          >
            <MoreVert sx={{ fontSize: 18 }} />
          </IconButton>
          
          <Popover
            open={Boolean(anchorEl)}
            anchorEl={anchorEl}
            onClose={handleMenuClose}
            disableScrollLock={true}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            sx={{
              '& .MuiPaper-root': {
                minWidth: 120,
                boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
                border: '1px solid',
                borderColor: 'divider'
              }
            }}
          >
            {/* แท็กสำหรับมือถือ */}
            <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
              {(['Important', 'Urgent', 'Not Urgent'] as TagType[]).map((tag) => (
                <MenuItem 
                  key={tag} 
                  onClick={() => {
                    handleTagChange(tag)
                    handleMenuClose()
                  }}
                  sx={{ 
                    justifyContent: 'space-between',
                    minHeight: 40
                  }}
                >
                  <Box sx={{ ml: 1, opacity: record.tag === tag ? 1 : 0.3 }}>
                    <TagChip tag={tag} />
                  </Box>
                </MenuItem>
              ))}
              <Box sx={{ height: 8, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            </Box>
            <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
              <ListItemIcon sx={{ color: 'inherit' }}>
                <Delete sx={{ fontSize: 18 }} />
              </ListItemIcon>
              <ListItemText primary="Delete" />
            </MenuItem>
          </Popover>
        </Box>
      </Box>

      {/* Content Area */}
      <Box sx={{ 
        p: 2, 
        maxWidth: 1200, 
        margin: '0 auto',
        display: 'flex',
        gap: SPACING.gap.large,
        width: '100%',
        flexDirection: { xs: 'column', md: 'row' }
      }}>
        <Box sx={{ flex: { xs: 1 }, height:'85vh' }}>
          <RecordInfoCard recordId={recordId} recordData={record} />
        </Box>
        <Box sx={{ flex: { xs: 1 }, height:'85vh' }}>
          <ContentTabs recordId={recordId} recordData={record} />
        </Box>
      </Box>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        open={deleteModalOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        recordTitle={record.title}
        isDeleting={deleteRecordMutation.isPending}
      />
    </Box>
  )
}