export const EMOJI_BACKGROUND_COLORS = [
  '#ff9800', // Orange
  '#4caf50', // Green  
  '#2196f3', // Blue
  '#9c27b0', // Purple
  '#f44336', // Red
  '#ff5722', // Deep Orange
  '#795548', // Brown
  '#607d8b', // Blue Grey
  '#e91e63', // Pink
  '#3f51b5', // Indigo
  '#009688', // Teal
  '#8bc34a', // Light Green
  '#ffc107', // Amber
  '#673ab7', // Deep Purple
  '#cddc39'  // Lime
] as const

export function getRandomEmojiColor(): string {
  const randomIndex = Math.floor(Math.random() * EMOJI_BACKGROUND_COLORS.length)
  return EMOJI_BACKGROUND_COLORS[randomIndex]
}