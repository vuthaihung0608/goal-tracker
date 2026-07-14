export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  outcome: string;
  deadlineDays: number;
  startDate: string; // ISO date string, e.g., "YYYY-MM-DD"
  dailySystem: string;
  completionStatuses: Record<string, boolean>; // key: "YYYY-MM-DD"
  subTasks: Record<string, SubTask[]>; // key: "YYYY-MM-DD"
  isArchived?: boolean;
}
