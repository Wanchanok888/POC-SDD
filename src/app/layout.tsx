'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { inter, notoSansThai } from './fonts'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
} from '@mui/material'
import {
  Menu as MenuIcon,
  Folder as FolderIcon,
} from '@mui/icons-material'
import ModeToggle from './components/ModeToggle'
import AppThemeProvider from './theme/ThemeProvider'
import './globals.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

const drawerWidth = 240

const menuItems = [
  { text: 'All Records', icon: <FolderIcon />, href: '/' },
]

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const drawer = (
    <Box sx={{ 
      height: '100%', 
      bgcolor: 'background.paper',
      color: 'text.primary',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Organization Section */}
      <Box sx={{ px: 2, py: 1 }}>
        <Typography variant="caption" sx={{ 
          color: 'text.secondary',
          textTransform: 'uppercase',
          letterSpacing: 1,
          fontSize: '0.7rem'
        }}>
          MENU
        </Typography>
      </Box>

      {/* Menu Items */}
      <List sx={{ flexGrow: 1, px: 1 }}>
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <ListItem key={item.text} disablePadding>
              <Link href={item.href} style={{ textDecoration: 'none', width: '100%' }}>
                <ListItemButton
                  sx={{
                    borderRadius: '6px',
                    mb: 0.5,
                    mx: 0.5,
                    color: isActive ? 'text.primary' : 'text.secondary',
                    bgcolor: isActive ? 'action.selected' : 'transparent',
                    fontWeight: isActive ? 600 : 400,
                    '&:hover': {
                      bgcolor: 'action.hover',
                      color: 'text.primary',
                    },
                  }}
                >
                  <ListItemIcon sx={{ 
                    color: isActive ? 'primary.main' : 'inherit', 
                    minWidth: 36, 
                    '& svg': { fontSize: '14px' } 
                  }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.text} sx={{ '& .MuiTypography-root': { fontSize: '14px' } }} />
                </ListItemButton>
              </Link>
            </ListItem>
          )
        })}
      </List>

      {/* Mode Toggle Section */}
      <Box sx={{ mt: 'auto', borderTop: '1px solid', borderColor: 'divider', pt: 1 }}>
        <ModeToggle />
      </Box>
    </Box>
  )

  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <head>
        <title>Smart Records | Home</title>
        <meta name="description" content="Smart Records - Manage your records efficiently" />
        <link rel="icon" href="/icon-web.svg" type="image/svg+xml" />
      </head>
      <body className={`antialiased ${inter.variable} ${notoSansThai.variable}`}>
        <QueryClientProvider client={queryClient}>
          <AppThemeProvider>
            <Box sx={{ display: 'flex', height: '100vh' }}>
          {/* Mobile AppBar */}
          <AppBar
            position="fixed"
            sx={{
              width: '100%',
              bgcolor: 'background.paper',
              color: 'text.primary',
              boxShadow: 'none',
              borderBottom: '1px solid',
              borderColor: 'divider',
              display: { xs: 'block', md: 'none' },
            }}
          >
            <Toolbar sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
              <Typography 
                variant="h6" 
                noWrap 
                component="div"
                sx={{ color: 'text.primary' }}
              >
                Smart Records
              </Typography>
            </Toolbar>
          </AppBar>

          {/* Sidebar */}
          <Box
            component="nav"
            sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
          >
            {/* Mobile drawer */}
            <Drawer
              variant="temporary"
              open={mobileOpen}
              onClose={handleDrawerToggle}
              ModalProps={{
                keepMounted: true,
              }}
              sx={{
                display: { xs: 'block', md: 'none' },
                '& .MuiDrawer-paper': {
                  boxSizing: 'border-box',
                  width: drawerWidth,
                  border: 'none',
                  borderRight: '1px solid',
                  borderColor: 'divider',
                },
              }}
            >
              {drawer}
            </Drawer>

            {/* Desktop drawer */}
            <Drawer
              variant="permanent"
              sx={{
                display: { xs: 'none', md: 'block' },
                '& .MuiDrawer-paper': {
                  boxSizing: 'border-box',
                  width: drawerWidth,
                  border: 'none',
                  borderRight: '1px solid',
                  borderColor: 'divider',
                },
              }}
              open
            >
              {drawer}
            </Drawer>
          </Box>

          {/* Main content */}
          <Box
            component="main"
            sx={(theme) => ({
              flexGrow: 1,
              p: { xs: 2, sm: 3 },
              mt: { xs: '64px', md: 0 },
              minHeight: '100vh',
              background: 'radial-gradient(circle, rgba(236, 228, 252, 1) 0%, rgba(255, 255, 255, 1) 100%)',
              ...theme.applyStyles('dark', {
                background: 'rgba(18, 18, 18, 1)',
              }),
            })}
          >
            {children}
          </Box>

            </Box>
            <ReactQueryDevtools initialIsOpen={false} />
          </AppThemeProvider>
        </QueryClientProvider>
      </body>
    </html>
  )
}