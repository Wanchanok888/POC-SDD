import { Button, ButtonProps } from '@mui/material'

interface PrimaryButtonProps extends Omit<ButtonProps, 'variant'> {
  children: React.ReactNode
}

export default function PrimaryButton({ children, sx, ...props }: PrimaryButtonProps) {
  return (
    <Button 
      variant="contained" 
      sx={{ 
        bgcolor: 'primary.main',
        textTransform: 'none',
        borderRadius: 2,
        color: 'primary.contrastText',
        boxShadow: 'none',
        px: 3,
        '&:hover': { 
          bgcolor: 'primary.dark',
          color: 'primary.contrastText',
          boxShadow: 'none'
        },
        ...sx
      }}
      {...props}
    >
      {children}
    </Button>
  )
}