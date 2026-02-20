// Task data model
export interface Task {
  id: string;
  name: string;
  priority: 1 | 2 | 3;  // 1=Low, 2=Medium, 3=High
  deadline: string | null;  // YYYY-MM-DD format
  impact: 1 | 2 | 3;  // 1=Low, 2=Medium, 3=High
  status: "todo" | "done";
}

// Daily focus lock model
export interface DailyFocus {
  date: string;  // YYYY-MM-DD format
  selectedTaskId: string | null;
  completed: boolean;
}

// Get today's date in YYYY-MM-DD format
export function getTodaysDate(): string {
  return new Date().toISOString().split("T")[0];
}

// Calculate deadline proximity bucket
// 3 = Due today or overdue
// 2 = Due in 1-2 days
// 1 = Due in 3-7 days
// 0 = No deadline or >7 days
export function getDeadlineProximity(deadline: string | null): number {
  if (!deadline) return 0;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const dueDate = new Date(deadline);
  dueDate.setHours(0, 0, 0, 0);
  
  const diffTime = dueDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays <= 0) return 3;  // Due today or overdue
  if (diffDays <= 2) return 2;  // Due in 1-2 days
  if (diffDays <= 7) return 1;  // Due in 3-7 days
  return 0;  // >7 days
}

// Calculate task score using the algorithm:
// Score = (priority × 3) + (deadlineProximity × 2) + (impact × 1)
export function calculateTaskScore(task: Task): number {
  const deadlineProximity = getDeadlineProximity(task.deadline);
  return (task.priority * 3) + (deadlineProximity * 2) + (task.impact * 1);
}
