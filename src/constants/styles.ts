// Global UI styling constants
export const UI_CONSTANTS = {
  // Typography (following CLAUDE.md guidelines)
  FONT_SIZES: {
    LOGO: '14px',
    BRAND: '16px', 
    ICON: '14px',
    MENU_ITEM: '14px',
    BODY: '14px',
    // Headers keep their original sizes
  },
  
  // Spacing (following CLAUDE.md guidelines)
  SPACING: {
    GRID_SPACING: 1.25, // 10px gaps consistently
    CARD_WIDTH: 220, // Fixed width for consistent spacing
    CONTAINER_MAX_WIDTH: '1200px',
  },
  
  // Material-UI theme colors
  COLORS: {
    PRIMARY: '#007AFF',
    SECONDARY: '#5856D6',
    SUCCESS: '#34C759',
    WARNING: '#FF9500',
    ERROR: '#FF3B30',
    INFO: '#007AFF',
    
    // Neutral colors
    WHITE: '#FFFFFF',
    BLACK: '#000000',
    GREY_50: '#FAFAFA',
    GREY_100: '#F5F5F5',
    GREY_200: '#EEEEEE',
    GREY_300: '#E0E0E0',
    GREY_400: '#BDBDBD',
    GREY_500: '#9E9E9E',
    GREY_600: '#757575',
    GREY_700: '#616161',
    GREY_800: '#424242',
    GREY_900: '#212121',
    
    // Dark theme colors
    DARK_BG: '#2a2a2a',
    DARK_TEXT_PRIMARY: '#ffffff',
    DARK_TEXT_SECONDARY: 'rgba(255, 255, 255, 0.8)',
  },
  
  // Border radius
  BORDER_RADIUS: {
    SMALL: '4px',
    MEDIUM: '8px',
    LARGE: '12px',
    XL: '16px',
    ROUND: '50%',
  },
  
  // Shadows
  SHADOWS: {
    LIGHT: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
    MEDIUM: '0 3px 6px rgba(0,0,0,0.16), 0 3px 6px rgba(0,0,0,0.23)',
    HEAVY: '0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23)',
  },
  
  // Z-index layers
  Z_INDEX: {
    MODAL: 1300,
    TOOLTIP: 1500,
    POPOVER: 1400,
    DRAWER: 1200,
    APP_BAR: 1100,
    FAB: 1050,
    BACKDROP: 1200,
  },

  // Media queries
  MEDIA_QUERIES: {
    XS: `@media (min-width: 0px)`,
    SM: `@media (min-width: 600px)`,
    MD: `@media (min-width: 900px)`,
    LG: `@media (min-width: 1200px)`,
    XL: `@media (min-width: 1536px)`,
    
    MOBILE: `@media (max-width: 599px)`,
    TABLET: `@media (min-width: 600px) and (max-width: 899px)`,
    DESKTOP: `@media (min-width: 900px)`,
  },
} as const

// Chat-specific UI styling constants
export const CHAT_UI_STYLES = {
  // Chat container
  CONTAINER: {
    MAX_HEIGHT: '70vh',
    MIN_HEIGHT: '400px',
    BORDER_RADIUS: '12px',
    BACKGROUND: '#FFFFFF',
    SHADOW: '0 4px 12px rgba(0,0,0,0.15)',
    PADDING: '16px',
  },
  
  // Message bubbles
  BUBBLES: {
    USER: {
      BACKGROUND: '#007AFF',
      TEXT_COLOR: '#FFFFFF',
      BORDER_RADIUS: '18px 18px 4px 18px',
      MAX_WIDTH: '70%',
      MARGIN: '8px 0 8px auto',
      PADDING: '12px 16px',
      SHADOW: '0 1px 2px rgba(0,0,0,0.1)',
    },
    
    ASSISTANT: {
      BACKGROUND: '#F2F2F2',
      TEXT_COLOR: '#000000',
      BORDER_RADIUS: '18px 18px 18px 4px',
      MAX_WIDTH: '70%',
      MARGIN: '8px auto 8px 0',
      PADDING: '12px 16px',
      SHADOW: '0 1px 2px rgba(0,0,0,0.1)',
    },
    
    SYSTEM: {
      BACKGROUND: '#FFF3CD',
      TEXT_COLOR: '#856404',
      BORDER: '1px solid #FFEAA7',
      BORDER_RADIUS: '8px',
      MARGIN: '8px 0',
      PADDING: '8px 12px',
      FONT_SIZE: '12px',
    },
  },
  
  // Message metadata
  METADATA: {
    FONT_SIZE: '11px',
    COLOR: '#666666',
    MARGIN_TOP: '4px',
    SPACING: '8px',
  },
  
  // Chat input
  INPUT: {
    MIN_HEIGHT: '44px',
    MAX_HEIGHT: '120px',
    BORDER_RADIUS: '22px',
    BACKGROUND: '#F8F9FA',
    BORDER: '1px solid #E9ECEF',
    PADDING: '12px 48px 12px 16px',
    FOCUS_BORDER: '1px solid #007AFF',
    PLACEHOLDER_COLOR: '#6C757D',
  },
  
  // Send button
  SEND_BUTTON: {
    WIDTH: '40px',
    HEIGHT: '40px',
    BORDER_RADIUS: '20px',
    BACKGROUND: '#007AFF',
    COLOR: '#FFFFFF',
    DISABLED_BACKGROUND: '#E9ECEF',
    DISABLED_COLOR: '#6C757D',
    POSITION: 'absolute',
    RIGHT: '4px',
    TOP: '50%',
    TRANSFORM: 'translateY(-50%)',
  },
  
  // Voice recording button
  VOICE_BUTTON: {
    WIDTH: '48px',
    HEIGHT: '48px',
    BORDER_RADIUS: '24px',
    IDLE_BACKGROUND: '#F8F9FA',
    IDLE_COLOR: '#6C757D',
    RECORDING_BACKGROUND: '#FF3B30',
    RECORDING_COLOR: '#FFFFFF',
    PULSE_ANIMATION: 'pulse 1s infinite',
    TRANSITION: 'all 0.3s ease',
  },
  
  // Suggested questions
  SUGGESTED_QUESTIONS: {
    CONTAINER: {
      MARGIN: '16px 0',
      MAX_HEIGHT: '200px',
      OVERFLOW: 'auto',
    },
    
    CARD: {
      BACKGROUND: '#F8F9FA',
      BORDER: '1px solid #E9ECEF',
      BORDER_RADIUS: '8px',
      PADDING: '12px 16px',
      MARGIN: '8px 0',
      CURSOR: 'pointer',
      TRANSITION: 'all 0.2s ease',
      HOVER_BACKGROUND: '#E9ECEF',
      HOVER_SCALE: '1.02',
      HOVER_SHADOW: '0 2px 4px rgba(0,0,0,0.1)',
    },
    
    TITLE: {
      FONT_SIZE: '14px',
      FONT_WEIGHT: '500',
      COLOR: '#495057',
      MARGIN_BOTTOM: '4px',
    },
    
    TEXT: {
      FONT_SIZE: '13px',
      COLOR: '#6C757D',
      LINE_HEIGHT: '1.4',
    },
  },
  
  // Loading states
  LOADING: {
    TYPING_DOTS: {
      SIZE: '6px',
      SPACING: '4px',
      COLOR: '#6C757D',
      ANIMATION_DURATION: '1.4s',
      ANIMATION_DELAY: ['0s', '0.2s', '0.4s'],
    },
    
    SKELETON: {
      BACKGROUND: 'linear-gradient(90deg, #F0F0F0 25%, #E0E0E0 50%, #F0F0F0 75%)',
      ANIMATION_DURATION: '1.5s',
      BORDER_RADIUS: '4px',
    },
    
    SPINNER: {
      SIZE: '20px',
      BORDER_WIDTH: '2px',
      COLOR: '#007AFF',
      ANIMATION_DURATION: '1s',
    },
  },
  
  // Audio visualization
  AUDIO_VISUALIZER: {
    BAR_WIDTH: '3px',
    BAR_GAP: '2px',
    BAR_COUNT: 20,
    MIN_HEIGHT: '4px',
    MAX_HEIGHT: '24px',
    COLOR: '#007AFF',
    INACTIVE_COLOR: '#E9ECEF',
    ANIMATION_DURATION: '0.1s',
    BORDER_RADIUS: '2px',
  },
  
  // Initial summary
  INITIAL_SUMMARY: {
    BACKGROUND: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    COLOR: '#FFFFFF',
    BORDER_RADIUS: '12px',
    PADDING: '20px',
    MARGIN: '16px 0',
    SHADOW: '0 4px 15px rgba(102, 126, 234, 0.4)',
  },
  
  // Chat management controls
  CONTROLS: {
    CONTAINER: {
      DISPLAY: 'flex',
      GAP: '8px',
      MARGIN: '16px 0',
      JUSTIFY_CONTENT: 'flex-end',
    },
    
    BUTTON: {
      PADDING: '6px 12px',
      BORDER_RADIUS: '6px',
      FONT_SIZE: '12px',
      BACKGROUND: '#F8F9FA',
      BORDER: '1px solid #DEE2E6',
      COLOR: '#495057',
      HOVER_BACKGROUND: '#E9ECEF',
      TRANSITION: 'all 0.2s ease',
    },
    
    DANGER_BUTTON: {
      BACKGROUND: '#FFF5F5',
      BORDER: '1px solid #FEB2B2',
      COLOR: '#C53030',
      HOVER_BACKGROUND: '#FED7D7',
    },
  },
  
  // Token usage display
  TOKEN_DISPLAY: {
    BACKGROUND: '#F7FAFC',
    BORDER: '1px solid #E2E8F0',
    BORDER_RADIUS: '6px',
    PADDING: '4px 8px',
    FONT_SIZE: '11px',
    COLOR: '#4A5568',
    DISPLAY: 'inline-block',
    MARGIN: '0 4px',
  },
  
  // Response time display
  RESPONSE_TIME: {
    COLOR: '#718096',
    FONT_SIZE: '11px',
    FONT_STYLE: 'italic',
  },
  
  // Error states
  ERROR: {
    BACKGROUND: '#FED7D7',
    BORDER: '1px solid #FEB2B2',
    COLOR: '#C53030',
    BORDER_RADIUS: '6px',
    PADDING: '12px',
    MARGIN: '8px 0',
    FONT_SIZE: '13px',
  },
  
  // Success states
  SUCCESS: {
    BACKGROUND: '#C6F6D5',
    BORDER: '1px solid #9AE6B4',
    COLOR: '#276749',
    BORDER_RADIUS: '6px',
    PADDING: '12px',
    MARGIN: '8px 0',
    FONT_SIZE: '13px',
  },
} as const

// Animation definitions
export const ANIMATIONS = {
  // Keyframes
  KEYFRAMES: {
    PULSE: `
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
      }
    `,
    
    TYPING_DOTS: `
      @keyframes typingDots {
        0%, 60%, 100% { transform: translateY(0); }
        30% { transform: translateY(-10px); }
      }
    `,
    
    FADE_IN: `
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `,
    
    SLIDE_IN_RIGHT: `
      @keyframes slideInRight {
        from { opacity: 0; transform: translateX(20px); }
        to { opacity: 1; transform: translateX(0); }
      }
    `,
    
    SLIDE_IN_LEFT: `
      @keyframes slideInLeft {
        from { opacity: 0; transform: translateX(-20px); }
        to { opacity: 1; transform: translateX(0); }
      }
    `,
    
    SKELETON_LOADING: `
      @keyframes skeletonLoading {
        0% { background-position: -200px 0; }
        100% { background-position: calc(200px + 100%) 0; }
      }
    `,
    
    SPIN: `
      @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `,
  },
  
  // Transitions
  TRANSITIONS: {
    FAST: '0.15s ease',
    NORMAL: '0.3s ease',
    SLOW: '0.5s ease',
    BOUNCE: '0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
  
  // Timing functions
  EASING: {
    EASE_IN: 'cubic-bezier(0.4, 0, 1, 1)',
    EASE_OUT: 'cubic-bezier(0, 0, 0.2, 1)',
    EASE_IN_OUT: 'cubic-bezier(0.4, 0, 0.2, 1)',
    BOUNCE: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
} as const

// Responsive breakpoints
export const BREAKPOINTS = {
  XS: '0px',
  SM: '600px',
  MD: '900px',
  LG: '1200px',
  XL: '1536px',
} as const

// Media queries
export const MEDIA_QUERIES = {
  XS: `@media (min-width: ${BREAKPOINTS.XS})`,
  SM: `@media (min-width: ${BREAKPOINTS.SM})`,
  MD: `@media (min-width: ${BREAKPOINTS.MD})`,
  LG: `@media (min-width: ${BREAKPOINTS.LG})`,
  XL: `@media (min-width: ${BREAKPOINTS.XL})`,
  
  MOBILE: `@media (max-width: ${BREAKPOINTS.SM})`,
  TABLET: `@media (min-width: ${BREAKPOINTS.SM}) and (max-width: ${BREAKPOINTS.MD})`,
  DESKTOP: `@media (min-width: ${BREAKPOINTS.MD})`,
} as const