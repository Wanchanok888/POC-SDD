# Sidebar Layout Design

A responsive sidebar layout with:
- Dark sidebar navigation on the left
- Main content area on the right
- Mobile-responsive with collapsible menu
- Empty state with action buttons

## Layout Structure

```
┌─────────────┬─────────────────────────────────┐
│   Sidebar   │        Main Content             │
│             │                                 │
│ - Logo      │  Header with title & controls   │
│ - Nav Menu  │                                 │
│ - Footer    │  Content Area                   │
│             │  (Empty state example)          │
│             │                                 │
└─────────────┴─────────────────────────────────┘
```

## Features
- **Responsive**: Collapses to mobile drawer on small screens
- **Dark Theme**: Dark sidebar with light main content
- **Material-UI**: Uses MUI components for consistency
- **TailwindCSS**: Utility classes for styling

## Typography Standards
- **Logo text**: 14px font size
- **Brand name**: 16px font size
- **Icons**: 14px font size
- **Menu items**: 14px font size
- **Body text**: 14px font size
- **Headers**: Keep original sizes (exempt from 14px rule)