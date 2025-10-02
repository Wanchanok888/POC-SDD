import { Typography, Card, CardContent } from '@mui/material'
import { UI_CONSTANTS } from '@/constants/styles'

export default function RecordContentCard() {
  return (
    <Card sx={{
      bgcolor: UI_CONSTANTS.COLORS.DARK_BG,
      borderRadius: UI_CONSTANTS.BORDER_RADIUS.MEDIUM,
      boxShadow: 'none',
      border: 'none',
      p: 3,
      width: '100%',
      height: '100%',
      minHeight: '575px',
      [UI_CONSTANTS.MEDIA_QUERIES?.MOBILE]: {
        minHeight: '300px',
        p: 2
      }
    }}>
      <CardContent sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        textAlign: 'center',
        height: '100%',
        '&:last-child': { pb: 3 }
      }}>
        <Typography
          variant="body2"
          sx={{
            fontSize: UI_CONSTANTS.FONT_SIZES.BODY,
            color: UI_CONSTANTS.COLORS.DARK_TEXT_SECONDARY,
            fontStyle: 'italic'
          }}
        >
          Content will be added here in the future
        </Typography>
      </CardContent>
    </Card>
  )
}