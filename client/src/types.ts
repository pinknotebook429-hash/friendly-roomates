export interface Roommate {
  id: string;
  name: string;
  color?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  frequencyDays: number;
  lastCompleted?: string;
  assigneeId?: string;
  rotation: string[];
}

export interface TaskWithState extends Task {
  dueDate: string;
  isOverdue: boolean;
  overdueDays: number;
  angryLevel: number;
}

