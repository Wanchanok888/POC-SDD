export interface Notebook {
  id: string;
  title: string;
  icon: string;
  iconColor: string;
  createdAt: Date;
  updatedAt: Date;
  recordCount: number;
  note?: string;
  tag: 'Important' | 'Urgent' | 'Not Urgent';
}

export const mockNotebooks: Notebook[] = [
  {
    id: "1",
    title: "Untitled notebook",
    icon: "📂",
    iconColor: "#ff9800",
    createdAt: new Date("2025-09-02"),
    updatedAt: new Date("2025-09-02"),
    recordCount: 0,
    note: "",
    tag: "Not Urgent",
  },
  {
    id: "2",
    title: "Waste Management: The King of Trash and Recycling Solutions",
    icon: "♻️",
    iconColor: "#4caf50",
    createdAt: new Date("2025-08-27"),
    updatedAt: new Date("2025-08-27"),
    recordCount: 9,
    note: "Business research notebook about waste management industry and recycling solutions",
    tag: "Important",
  },
  {
    id: "3",
    title: "Marketing Strategy 2025",
    icon: "📈",
    iconColor: "#2196f3",
    createdAt: new Date("2025-08-25"),
    updatedAt: new Date("2025-09-01"),
    recordCount: 5,
    note: "Strategic planning notebook for marketing initiatives and campaigns for 2025",
    tag: "Urgent",
  },
];
