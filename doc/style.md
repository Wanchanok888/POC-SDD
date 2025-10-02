# Style Guidelines

## Card Component Styling

### Standard Card Style
All Card components should follow this consistent styling:

```tsx
<Card sx={{ 
  bgcolor: 'background.paper',
  borderRadius: 3,
  boxShadow: 'none',
  border: '2px solid',
  borderColor: 'divider',
}}>
```

### Key Properties:
- **Background**: `bgcolor: 'background.paper'` - Uses theme background paper color
- **Border Radius**: `borderRadius: 3` - Consistent rounded corners
- **Border**: `2px solid` border with `divider` color for definition
- **Shadow**: `boxShadow: 'none'` - No drop shadow for minimal design

### Usage Example:
```tsx
import { Card, CardContent, Typography } from '@mui/material'

<Card sx={{ 
  bgcolor: 'background.paper',
  borderRadius: 3,
  boxShadow: 'none',
  border: '2px solid',
  borderColor: 'divider',
}}>
  <CardContent>
    <Typography variant="h6">Card Title</Typography>
    <Typography variant="body1">Card content</Typography>
  </CardContent>
</Card>
```

## Button Component Styling

### Primary Button (Contained)
Use for main actions and call-to-action buttons:

```tsx
<Button 
  variant="contained" 
  sx={{ 
    bgcolor: '#7c3aed',
    textTransform: 'none',
    borderRadius: 2,
    color: 'white',
    boxShadow: 'none',
    px: 3,
    '&:hover': { 
      bgcolor: '#7c3aed',
      color: 'white',
      boxShadow: 'none'
    }
  }}
>
  Button Text
</Button>
```

### Secondary Button (Outlined)
Use for secondary actions:

```tsx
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
      color: 'primary.main'
    }
  }}
>
  Button Text
</Button>
```

### Button Properties:
- **Primary Background**: `#7c3aed` (vibrant purple) - static, no hover effect
- **Secondary Border**: `#ddd` with `primary.main` hover border
- **Primary Hover**: Static appearance - maintains same colors on hover
- **Secondary Hover**: Uses `#f3e8ff` background with purple accents
- **Border Radius**: `borderRadius: 2` - Consistent rounded corners
- **Text Transform**: `textTransform: 'none'` - Preserve original casing
- **Shadow**: `boxShadow: 'none'` - Flat design without shadows
- **Padding**: `px: 3` - Horizontal padding of 24px
- **Colors**: White text on primary, `#666` text on secondary, `primary.main` on secondary hover

## Hover States Styling

### Card Hover Effects
Cards use sophisticated hover effects with transforms and color changes:

```tsx
'&:hover': {
  bgcolor: 'rgba(183, 148, 246, 0.1)',
  borderColor: 'primary.main',
  transform: 'scale(1.02)'
}
```

### Universal Hover Background
For secondary elements, use consistent hover styling:

```tsx
'&:hover': {
  bgcolor: '#f3e8ff',
  // Additional hover properties as needed
}
```

### Hover Guidelines:
- **Card Hover**: Uses `rgba(183, 148, 246, 0.1)` background with `scale(1.02)` transform
- **Secondary Elements**: Use `#f3e8ff` (soft pastel purple) background
- **Border Accent**: Use `primary.main` for border colors on hover
- **Transform**: Apply subtle scaling effects for interactive feedback
- **Transitions**: Use `transition: 'all 0.2s ease'` for smooth animations

### Examples:
```tsx
// Card hover with transform
'&:hover': { 
  bgcolor: 'rgba(183, 148, 246, 0.1)',
  borderColor: 'primary.main',
  transform: 'scale(1.02)'
}

// Button hover
'&:hover': { 
  bgcolor: '#f3e8ff', 
  color: 'primary.main' 
}

// Menu item hover (from layout)
'&:hover': {
  bgcolor: 'action.hover',
  color: 'text.primary'
}
```

## Layout & Spacing

### Grid Spacing
Use consistent 10px gaps between elements:

```tsx
<Grid container spacing={1.25}>
  {/* spacing={1.25} = 10px gap (1.25 × 8px) */}
</Grid>
```

### Spacing Guidelines:
- **Grid Spacing**: Use `spacing={1.25}` for 10px gaps between grid items
- **Card Layouts**: Maintain 10px consistent spacing between cards
- **Responsive**: Cards should be `width: '100%'` to fill grid columns properly

## Theme Integration

### Background System
The app uses a sophisticated background system:

```tsx
// Main content area
background: 'radial-gradient(circle, rgba(236, 228, 252, 1) 0%, rgba(255, 255, 255, 1) 100%)',
// Dark mode support
...theme.applyStyles('dark', {
  background: 'rgba(18, 18, 18, 1)',
})
```

### Color System:
- **Primary**: Uses theme `primary.main` and `primary.contrastText`
- **Background**: `background.paper` for cards and surfaces
- **Text**: `text.primary`, `text.secondary` for proper theme support
- **Borders**: `divider` color for consistent theming
- **Actions**: `action.hover`, `action.selected` for interactive states

## Interactive Elements

### Dashed Border Cards (Add Cards)
```tsx
border: '2px dashed',
borderColor: 'divider',
'&:hover': {
  borderColor: 'primary.main',
  bgcolor: 'rgba(183, 148, 246, 0.1)'
}
```

### Drag and Drop States
```tsx
cursor: isDragging ? 'grabbing' : 'grab',
opacity: isDragging ? 0.3 : 1,
transform: isDragging ? 'scale(0.98)' : 'scale(1)',
transition: 'all 0.2s ease'
```

## Design Principles
- Clean design with subtle borders for definition
- Radial gradient backgrounds for visual depth
- Interactive transforms and hover effects
- Theme-aware colors for dark/light mode support
- Purple accent color system (`#7c3aed`, `rgba(183, 148, 246, 0.1)`)
- Sophisticated hover states with scaling and color changes
- 10px spacing gaps for consistent layout
- Typography sized at 14px for body text and UI elements