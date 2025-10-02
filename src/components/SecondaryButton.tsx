import { Button, ButtonProps } from '@mui/material'

interface SecondaryButtonProps extends Omit<ButtonProps, 'variant'> {
  children: React.ReactNode
}

export default function SecondaryButton({ children, sx, ...props }: SecondaryButtonProps) {
  return (
    <Button 
      variant="outlined" 
      sx={{ 
        borderColor: '#ddd',
        color: '#666',
        textTransform: 'none',
        borderRadius: 2,
        px: 3,
        '&:hover': { 
          borderColor: 'primary.main', 
          bgcolor: '#f3e8ff',
          color: 'primary.main',
          ...((theme) => theme.applyStyles('dark', {
            bgcolor: 'rgba(183, 148, 246, 0.3)'
          }))
        },
        ...sx
      }}
      {...props}
    >
      {children}
    </Button>
  )
}