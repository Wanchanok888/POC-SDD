// UI Constants for consistent styling across components
export const UI_CONSTANTS = {
  // Common spacing
  SPACING: {
    XS: 0.5,
    SM: 1,
    MD: 2,
    LG: 3,
    XL: 4,
    XXL: 6,
  },

  // Border radius
  BORDER_RADIUS: {
    SM: 2,
    MD: 3,
    LG: 4,
  },

  // Common paper/card styles
  CARD_STYLE: {
    borderRadius: 3,
    boxShadow: 'none',
    border: '2px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
  },

  // Font sizes
  FONT_SIZE: {
    XS: '11px',
    SM: '14px',
    MD: '16px',
    LG: '18px',
  },

  // Common heights
  HEIGHT: {
    FULL: '100%',
    TAB_MIN: 48,
  },

  // Flex layouts
  FLEX: {
    CENTER: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    COLUMN: {
      display: 'flex',
      flexDirection: 'column',
    },
    BETWEEN: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    ROW: {
      display: 'flex',
      alignItems: 'center',
    },
  },

  // Scrollbar styles
  SCROLLBAR: {
    width: '6px',
    track: {
      bgcolor: 'transparent',
    },
    thumb: {
      bgcolor: 'rgba(0, 0, 0, 0.2)',
      borderRadius: '10px',
      '&:hover': {
        bgcolor: 'rgba(0, 0, 0, 0.3)',
      }
    }
  },

  // Common animations
  TRANSITIONS: {
    FAST: '0.1s ease',
    NORMAL: '0.2s ease',
    SLOW: '0.3s ease',
  },

  // Text styles
  TEXT: {
    MONO: {
      fontFamily: 'monospace',
      fontSize: '11px',
    },
    WRAP: {
      whiteSpace: 'pre-wrap',
      lineHeight: 1.8,
    },
  },
} as const

// Content Tab specific styles
export const CONTENT_TAB_STYLES = {
  TRANSCRIPT_BOX: {
    maxHeight: '400px',
    overflow: 'auto',
    bgcolor: 'rgba(248, 249, 250, 0.8)',
    borderRadius: 2,
    p: 3,
    border: '1px solid rgba(0, 0, 0, 0.08)',
    position: 'relative',
    backdropFilter: 'blur(10px)',
    '&::-webkit-scrollbar': { width: UI_CONSTANTS.SCROLLBAR.width },
    '&::-webkit-scrollbar-track': UI_CONSTANTS.SCROLLBAR.track,
    '&::-webkit-scrollbar-thumb': UI_CONSTANTS.SCROLLBAR.thumb,
  },

  TRANSCRIPT_TEXT: {
    ...UI_CONSTANTS.TEXT.WRAP,
    fontSize: UI_CONSTANTS.FONT_SIZE.SM,
    color: '#2d3748',
    fontWeight: 400,
    letterSpacing: '0.01em',
  },

  INFO_ROW: {
    ...UI_CONSTANTS.FLEX.BETWEEN,
  },

  INFO_GRID: {
    display: 'flex',
    flexDirection: 'column',
    gap: 1.5,
  },
} as const

// Chat styles
export const CHAT_STYLES = {
  HEADER: {
    p: UI_CONSTANTS.SPACING.MD,
    borderBottom: 1,
    borderColor: 'divider',
    ...UI_CONSTANTS.FLEX.BETWEEN,
  },

  TITLE: {
    fontSize: UI_CONSTANTS.FONT_SIZE.MD,
    fontWeight: 600,
  },

  BUTTON_GROUP: {
    display: 'flex',
    gap: UI_CONSTANTS.SPACING.SM,
  },
} as const

// Base color palette
const BASE_COLORS = {
  SUCCESS: {
    bgcolor: '#f0fff4',
    color: '#22543d',
    borderColor: '#68d391'
  },
  PRIMARY: {
    bgcolor: '#ebf8ff',
    color: '#2c5282',
    borderColor: '#90cdf4'
  },
  ERROR: {
    bgcolor: '#fff5f5',
    color: '#e53e3e',
    borderColor: '#feb2b2'
  },
  WARNING: {
    bgcolor: '#fffaf0',
    color: '#dd6b20',
    borderColor: '#fbb040'
  },
  DEFAULT: {
    bgcolor: '#f7fafc',
    color: '#2d3748',
    borderColor: '#cbd5e0'
  }
} as const

// Processing status colors
export const STATUS_COLORS = {
  COMPLETED: BASE_COLORS.SUCCESS,
  PROCESSING: BASE_COLORS.PRIMARY,
  FAILED: BASE_COLORS.ERROR,
  PENDING: BASE_COLORS.DEFAULT,
  DEFAULT: BASE_COLORS.DEFAULT
} as const

// Priority colors
export const PRIORITY_COLORS = {
  URGENT: BASE_COLORS.ERROR,
  IMPORTANT: BASE_COLORS.WARNING,
  NOT_URGENT: BASE_COLORS.SUCCESS
} as const

// Legacy chip colors (for backward compatibility)
export const CHIP_COLORS = BASE_COLORS