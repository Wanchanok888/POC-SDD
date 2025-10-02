'use client'

import { Box, Typography, Grid } from '@mui/material'
import { useRecords } from '@/hooks/useRecords'
import AddRecordCard from './components/AddRecordCard'
import ClientOnlyDragAndDrop from './components/ClientOnlyDragAndDrop'

export default function HomePage() {
  const { data: records = [], isLoading } = useRecords()

  // Convert records to notebook format for compatibility
  const notebooks = records.map(record => ({
    id: record.id,
    title: record.title,
    icon: record.icon,
    iconColor: record.icon_color,
    createdAt: new Date(record.created_at),
    updatedAt: new Date(record.updated_at),
    recordCount: record.record_count,
    note: record.note || '',
    tag: record.tag
  }))

  return (
    <Box sx={{ 
      bgcolor: 'background.paper',
      borderRadius: 3,
      border: '1px solid',
      borderColor: 'divider',
      p: 4
    }}>
      <Typography variant="h4" sx={{ 
        mb: 3, 
        fontWeight: 600, 
        color: 'text.primary',
        fontSize: '24px'
      }}>
        All records
      </Typography>
      
      <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
        <Grid container spacing={1.25}>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 3 }}>
            <AddRecordCard />
          </Grid>
          
          {!isLoading && (
            <ClientOnlyDragAndDrop initialNotebooks={notebooks} />
          )}
        </Grid>
      </Box>
    </Box>
  )
}