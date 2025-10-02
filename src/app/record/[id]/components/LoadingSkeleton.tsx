'use client'

import { Box, Skeleton, Card, CardContent } from '@mui/material'
import { TYPOGRAPHY, CARD_STYLES } from '../../../constants/styles'

export function TopBarSkeleton() {
  return (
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
      mx: { xs: -2, sm: -3 },
      zIndex: 1
    }}>
      <Skeleton variant="circular" width={32} height={32} />
      <Skeleton variant="text" sx={{ fontSize: TYPOGRAPHY.fontSize.title, flexGrow: 1, width: '200px' }} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Skeleton variant="rounded" width={60} height={24} />
        <Skeleton variant="rounded" width={60} height={24} />
        <Skeleton variant="rounded" width={80} height={24} />
        <Skeleton variant="circular" width={30} height={30} />
      </Box>
    </Box>
  )
}

export function RecordInfoCardSkeleton() {
  return (
    <Card sx={{ 
      height: '100%',
      minHeight: CARD_STYLES.minHeight.skeleton,
      ...CARD_STYLES.common
    }}>
      <CardContent sx={{ p: 3, height: '100%' }}>
        {/* Creation Date */}
        <Box sx={{ mb: 3 }}>
          <Skeleton variant="text" width={100} height={20} sx={{ mb: 1 }} />
          <Skeleton variant="text" width={150} height={16} />
        </Box>

        {/* Description */}
        <Box sx={{ mb: 3 }}>
          <Skeleton variant="text" width={80} height={20} sx={{ mb: 1 }} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Skeleton variant="text" width="100%" height={16} />
            <Skeleton variant="text" width="80%" height={16} />
            <Skeleton variant="text" width="60%" height={16} />
          </Box>
        </Box>

        {/* Audio Section */}
        <Box sx={{ mb: 3 }}>
          <Skeleton variant="text" width={100} height={20} sx={{ mb: 2 }} />
          <Box sx={{ 
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 2,
            p: 3,
            textAlign: 'center',
            minHeight: 200,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2
          }}>
            <Skeleton variant="circular" width={48} height={48} />
            <Skeleton variant="text" width={200} height={20} />
            <Skeleton variant="text" width={150} height={16} />
          </Box>
        </Box>

        {/* Additional controls */}
        <Box sx={{ display: 'flex', gap: 2, mt: 'auto', pt: 2 }}>
          <Skeleton variant="rounded" width={100} height={36} />
          <Skeleton variant="rounded" width={100} height={36} />
        </Box>
      </CardContent>
    </Card>
  )
}

export function RecordContentCardSkeleton() {
  return (
    <Card sx={{ 
      height: '100%',
      minHeight: CARD_STYLES.minHeight.skeleton,
      ...CARD_STYLES.common
    }}>
      <CardContent sx={{ p: 3, height: '100%' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
          {/* Header */}
          <Box sx={{ mb: 2 }}>
            <Skeleton variant="text" width={120} height={20} sx={{ mb: 1 }} />
            <Skeleton variant="text" width="100%" height={16} />
          </Box>

          {/* Content area */}
          <Box sx={{ 
            flex: 1, 
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 1
          }}>
            <Skeleton variant="text" width="100%" height={16} />
            <Skeleton variant="text" width="85%" height={16} />
            <Skeleton variant="text" width="92%" height={16} />
            <Skeleton variant="text" width="78%" height={16} />
            <Skeleton variant="text" width="95%" height={16} />
            <Skeleton variant="text" width="70%" height={16} />
            <Skeleton variant="text" width="88%" height={16} />
            <Skeleton variant="text" width="75%" height={16} />
          </Box>

          {/* Bottom controls */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
            <Skeleton variant="rounded" width={80} height={32} />
            <Skeleton variant="rounded" width={100} height={32} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}