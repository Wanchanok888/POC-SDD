# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Development server**: `bun run dev` (runs on port 3045)
- **Build**: `bun run build`
- **Production server**: `bun run start` (runs on port 3045)
- **Lint**: `bun run lint`

## Architecture Overview

This is a Next.js 15 application with the following tech stack:

### Core Framework
- **Next.js 15** with App Router (src/app directory structure)
- **TypeScript** for type safety
- **React 19** for UI components

### Styling
- **TailwindCSS v3** for utility-first CSS
- **Material-UI v7** (@mui/material, @mui/icons-material) for React components
- **Emotion** for CSS-in-JS styling (MUI dependency)

### State Management & Data
- **Zustand** for global state management (configured but not yet used)
- **TanStack Query (React Query) v5** for server state management (configured but not yet used)
- **TanStack Query DevTools** available in development

### Configuration
- Custom port 3045 for both dev and production
- TypeScript path aliases: `@/*` maps to `./src/*`
- MUI package optimization enabled in Next.js config
- TailwindCSS configured for src/pages, src/components, and src/app directories

### Project Structure
- `src/app/` - Next.js App Router pages and layouts
- `src/app/layout.tsx` - Root layout with basic HTML structure
- `src/app/page.tsx` - Home page with MUI Button and TailwindCSS styling
- No components, lib, or utils directories yet (project is minimal)

#### Page Structure Convention
When creating new pages in `src/app/`, each page should have its own folder with the following structure:
```
pagename/
├── hook/          # Custom hooks specific to this page
├── component/     # Components specific to this page
├── style/         # Styles specific to this page
└── page.tsx       # The main page component
```

Example:
```
src/app/home/
├── hook/
├── component/
├── style/
└── page.tsx
```

### Key Implementation Details
- Uses 'use client' directive for client-side interactivity
- Combines TailwindCSS utilities with MUI component styling
- TypeScript strict mode enabled
- Bun lockfile (bun.lockb) indicates Bun is likely used as package manager

## Code Writing Rules

- Code must be concise, readable, and straightforward without complexity
- Code must not duplicate functionality
- No hardcoded values - store constants in `src/constants`
- Follow current best practices
- Minimize custom UI - use Material-UI components whenever possible
- Use latest style conventions and best practices
- Functions must be easy to test
- Components must clearly separate presentation and container logic
- Backend code must prioritize security and optimal query performance
- Shared variables between components should use useContext or Zustand following best practices
- **IMPORTANT**: Always reference `doc/style.md` for component styling guidelines before creating UI components
- **Performance Optimization**: Minimize re-renders by using React.memo(), useMemo(), useCallback(), and proper component structure
- **Latest Versions**: Code style must use the latest version of libraries and frameworks

### Typography Standards
- **Logo text**: 14px font size
- **Brand name**: 16px font size
- **Icons**: 14px font size
- **Menu items**: 14px font size
- **Body text**: 14px font size
- **Headers**: Keep original sizes (exempt from 14px rule)

### Layout and Spacing Guidelines
- **Consistent Spacing is Critical**: Always ensure uniform spacing between UI elements
- **Grid Layout**: Use `Grid size="auto"` with fixed-width cards for consistent spacing
- **Card Dimensions**: Fixed width (e.g., 220px) ensures predictable grid behavior
- **Container Width**: Wrap grids in containers with `maxWidth` to prevent excessive stretching on large screens
- **Spacing Values**: Use `spacing={1.25}` for 10px gaps consistently throughout the application

### Git Commit Guidelines
- **NO Claude Attribution**: Commit messages MUST NOT include "🤖 Generated with [Claude Code](https://claude.ai/code)" or any similar attribution
- **Clean Messages**: Keep commit messages professional and concise without AI tool references