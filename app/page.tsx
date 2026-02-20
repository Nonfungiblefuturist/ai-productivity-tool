"use client";

import { useState, useEffect } from "react";
import { Plus, Check, Target, Sparkles, ArrowRight, Calendar } from "lucide-react";
import { Task, DailyFocus, getTodaysDate, calculateTaskScore, getDeadlineProximity } from "@/lib/types";
import { loadTasks, saveTasks, loadDailyFocus, saveDailyFocus } from "@/lib/storage";
import { ErrorBoundary } from "@/components/error-boundary";
import { DemoBadge } from "@/components/demo-badge";

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dailyFocus, setDailyFocus] = useState<DailyFocus | null>(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({ name: "", priority: 2, deadline: "", impact: 2 });
  const [isLoaded, setIsLoaded] = useState(false);

  // Load data on mount
  useEffect(() => {
    const loadedTasks = loadTasks();
    const loadedDailyFocus = loadDailyFocus();
    setTasks(loadedTasks);
    setDailyFocus(loadedDailyFocus);
    setIsLoaded(true);
  }, []);

  // Save tasks when they change
  useEffect(() => {
    if (isLoaded) saveTasks(tasks);
  }, [tasks, isLoaded]);

  // Save daily focus when it changes
  useEffect(() => {
    if (isLoaded && dailyFocus) saveDailyFocus(dailyFocus);
  }, [dailyFocus, isLoaded]);

  // Select today's focus if needed
  useEffect(() => {
    if (!isLoaded) return;
    
    const today = getTodaysDate();
    
    // Check if we need to select a new focus
    const needsNewFocus = !dailyFocus || 
      dailyFocus.date !== today || 
      (dailyFocus.selectedTaskId && !tasks.find(t => t.id === dailyFocus.selectedTaskId && t.status === "todo"));
    
    if (needsNewFocus) {
      selectTodaysFocus();
    }
  }, [tasks, dailyFocus, isLoaded]);

  const selectTodaysFocus = () => {
    const today = getTodaysDate();
    const incompleteTasks = tasks.filter(t => t.status === "todo");
    
    if (incompleteTasks.length === 0) {
      setDailyFocus({ date: today, selectedTaskId: null, completed: false });
      return;
    }

    // Calculate scores for all incomplete tasks
    const tasksWithScores = incompleteTasks.map(task => ({
      task,
      score: calculateTaskScore(task)
    }));

    // Sort by score (descending), then by deadline (ascending for ties)
    tasksWithScores.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      // Tie-breaker: earliest deadline
      if (!a.task.deadline) return 1;
      if (!b.task.deadline) return -1;
      return new Date(a.task.deadline).getTime() - new Date(b.task.deadline).getTime();
    });

    const selectedTask = tasksWithScores[0]?.task;
    setDailyFocus({
      date: today,
      selectedTaskId: selectedTask?.id || null,
      completed: false
    });
  };

  const addTask = () => {
    if (!newTask.name.trim()) return;
    
    const task: Task = {
      id: Date.now().toString(),
      name: newTask.name.trim(),
      priority: newTask.priority as 1 | 2 | 3,
      deadline: newTask.deadline || null,
      impact: newTask.impact as 1 | 2 | 3,
      status: "todo"
    };
    
    setTasks([...tasks, task]);
    setNewTask({ name: "", priority: 2, deadline: "", impact: 2 });
    setShowAddTask(false);
  };

  const completeTask = () => {
    if (!dailyFocus?.selectedTaskId) return;
    
    setTasks(tasks.map(t => 
      t.id === dailyFocus.selectedTaskId ? { ...t, status: "done" } : t
    ));
    
    setDailyFocus({ ...dailyFocus, completed: true });
    // New focus will be selected by the useEffect
  };

  const getTodaysFocusTask = (): Task | null => {
    if (!dailyFocus?.selectedTaskId) return null;
    return tasks.find(t => t.id === dailyFocus.selectedTaskId) || null;
  };

  const getContextMessage = (task: Task): string => {
    const proximity = getDeadlineProximity(task.deadline);
    const priorityLabels = { 1: "Low", 2: "Medium", 3: "High" };
    
    if (proximity === 3) return `Due today or overdue. ${priorityLabels[task.priority]} priority.`;
    if (proximity === 2) return `Due in 1-2 days. ${priorityLabels[task.priority]} priority.`;
    if (proximity === 1) return `Due in 3-7 days. ${priorityLabels[task.priority]} priority.`;
    return `${priorityLabels[task.priority]} priority task. Take your time.`;
  };

  const todaysTask = getTodaysFocusTask();
  const hasTasks = tasks.length > 0;
  const allCompleted = hasTasks && tasks.every(t => t.status === "done");

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Today's Focus</h1>
          <p className="text-slate-500">One task. One focus. No decisions.</p>
        </div>

        {/* Demo Badge */}
        <DemoBadge />

        {/* Today's Focus Card */}
        <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8 mb-6">
          {!hasTasks ? (
            <div className="text-center py-8">
              <Target className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 mb-2">No tasks yet.</p>
              <p className="text-sm text-slate-400">Add one to generate Today's Focus.</p>
            </div>
          ) : allCompleted ? (
            <div className="text-center py-8">
              <Check className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <p className="text-slate-900 font-medium mb-2">You're clear today.</p>
              <p className="text-sm text-slate-400">Add something new or take the win.</p>
            </div>
          ) : !todaysTask ? (
            <div className="text-center py-8">
              <Sparkles className="w-12 h-12 text-amber-400 mx-auto mb-4" />
              <p className="text-slate-500">Selecting your focus...</p>
            </div>
          ) : (
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-sm font-medium mb-6">
                <Target className="w-4 h-4" />
                Today's Focus
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4 leading-tight">
                {todaysTask.name}
              </h2>
              
              <div className="bg-slate-50 rounded-lg p-4 mb-6">
                <p className="text-sm text-slate-500 uppercase tracking-wide mb-1">Why this matters</p>
                <p className="text-slate-700">{getContextMessage(todaysTask)}</p>
              </div>

              <button
                onClick={completeTask}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-all active:scale-[0.98]"
              >
                <Check className="w-5 h-5" />
                Mark Complete
              </button>
            </div>
          )}
        </div>

        {/* Add Task Button */}
        {!showAddTask && (
          <button
            onClick={() => setShowAddTask(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-slate-300 text-slate-500 rounded-xl hover:border-slate-400 hover:text-slate-700 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Task
          </button>
        )}

        {/* Add Task Form */}
        {showAddTask && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Add New Task</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Task name</label>
                <input
                  type="text"
                  value={newTask.name}
                  onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                  onKeyPress={(e) => e.key === "Enter" && addTask()}
                  placeholder="What needs to be done?"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: Number(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value={3}>High (3x)</option>
                    <option value={2}>Medium (2x)</option>
                    <option value={1}>Low (1x)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Impact</label>
                  <select
                    value={newTask.impact}
                    onChange={(e) => setNewTask({ ...newTask, impact: Number(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value={3}>High</option>
                    <option value={2}>Medium</option>
                    <option value={1}>Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Deadline (optional)
                  </span>
                </label>
                <input
                  type="date"
                  value={newTask.deadline}
                  onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowAddTask(false)}
                  className="flex-1 px-4 py-2 border rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={addTask}
                  disabled={!newTask.name.trim()}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ArrowRight className="w-4 h-4" />
                  Add Task
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Task List Summary */}
        {hasTasks && (
          <div className="mt-6 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>{tasks.filter(t => t.status === "todo").length} remaining</span>
              <span>{tasks.filter(t => t.status === "done").length} completed</span>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
