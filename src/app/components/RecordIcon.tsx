import { Box, Typography } from '@mui/material'

interface RecordIconProps {
  icon: string
  iconColor: string
}

export default function RecordIcon({ icon, iconColor }: RecordIconProps) {
  return (
    <Box sx={{
      width: 40,
      height: 40,
      bgcolor: iconColor,
      borderRadius: 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0
    }}>
      <Typography sx={{ fontSize: '20px' }}>
        {icon}
      </Typography>
    </Box>
  )
}