export const COLORS = {
  primary: "#b794f6",
  border: "#ddd",
  text: {
    primary: "#333",
    secondary: "#ddd",
    muted: "#999",
  },
  error: "#d32f2f",
  background: {
    light: "#f5f5f5",
    hover: "#f0f0f0",
  },
  hover: {
    primary: "#b794f6",
    background: "#f3e8ff",
    border: "#b794f6",
  },
} as const;

export const TYPOGRAPHY = {
  fontSize: {
    small: "12px",
    body: "14px",
    title: "16px",
  },
} as const;

export const SPACING = {
  borderRadius: 2,
  gap: {
    small: 1,
    medium: 1.25,
    large: 1.25,
  },
} as const;

export const CARD_STYLES = {
  common: {
    boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.1)",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 2,
  },
  minHeight: {
    skeleton: "575px",
  },
} as const;
