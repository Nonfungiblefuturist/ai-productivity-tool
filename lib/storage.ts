import { Task, DailyFocus } from "./types";

const TASKS_KEY = "cfo-tasks";
const DAILY_FOCUS_KEY = "cfo-daily-focus";

// Load tasks from localStorage
export function loadTasks(): Task[] {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem(TASKS_KEY);
  if (!saved) return [];
  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

// Save tasks to localStorage
export function saveTasks(tasks: Task[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

// Load daily focus from localStorage
export function loadDailyFocus(): DailyFocus | null {
  if (typeof window === "undefined") return null;
  const saved = localStorage.getItem(DAILY_FOCUS_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

// Save daily focus to localStorage
export function saveDailyFocus(dailyFocus: DailyFocus): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(DAILY_FOCUS_KEY, JSON.stringify(dailyFocus));
}
