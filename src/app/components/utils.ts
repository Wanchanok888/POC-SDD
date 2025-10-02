export const formatDate = (date: Date) => {
  return date.toLocaleDateString('th-TH', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  })
}

export const isTextOverflowing = (text: string) => {
  // Approximate character limit for 2 lines at 16px font size
  // Conservative estimate for responsive card widths
  return text.length > 40
}

export const isNoteOverflowing = (text: string) => {
  // Approximate character limit for note text in card width
  // Conservative estimate for single line with padding
  return text.length > 35
}