"use client";

import { useState, useEffect } from "react";
import { Plus, Check, Target, Sparkles, Calendar, Zap, Trophy } from "lucide-react";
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
  const [isSelecting, setIsSelecting] = useState(false);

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
    
    if (needsNewFocus && tasks.filter(t => t.status === "todo").length > 0) {
      setIsSelecting(true);
      // Small delay for visual effect
      const timer = setTimeout(() => {
        selectTodaysFocus();
        setIsSelecting(false);
      }, 800);
      return () => clearTimeout(timer);
    } else {
      setIsSelecting(false);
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

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 3: return "bg-rose-100 text-rose-700 border-rose-200";
      case 2: return "bg-amber-100 text-amber-700 border-amber-200";
      default: return "bg-emerald-100 text-emerald-700 border-emerald-200";
    }
  };

  const todaysTask = getTodaysFocusTask();
  const hasTasks = tasks.length > 0;
  const allCompleted = hasTasks && tasks.every(t => t.status === "done");
  const incompleteCount = tasks.filter(t => t.status === "todo").length;
  const completedCount = tasks.filter(t => t.status === "done").length;

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#fafaf9] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-orange-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-500 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafaf9] flex flex-col">
      {/* Header */}
      <header className="pt-8 pb-4 px-6 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 shadow-lg shadow-orange-200 mb-4">
          <Target className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-stone-800 mb-1">Today's Focus</h1>
        <p className="text-stone-500 text-sm">One task. One focus. No decisions.</p>
      </header>

      {/* Demo Badge */}
      <div className="px-6 mb-4">
        <DemoBadge />
      </div>

      {/* Main Content */}
      <div className="flex-1 px-6 pb-32">
        {/* Today's Focus Card */}
        <div className="bg-white rounded-3xl shadow-soft-lg border border-stone-100 p-6 md:p-8 mb-6 animate-scale-in">
          {!hasTasks ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-stone-100 to-stone-200 flex items-center justify-center">
                <Zap className="w-10 h-10 text-stone-400" />
              </div>
              <h3 className="text-xl font-semibold text-stone-700 mb-2">No tasks yet</h3>
              <p className="text-stone-500 mb-6">Add your first task to get focused.</p>
              <button
                onClick={() => setShowAddTask(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-medium transition-all shadow-lg shadow-orange-200 active:scale-95"
              >
                <Plus className="w-5 h-5" />
                Add First Task
              </button>
            </div>
          ) : allCompleted ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-200">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-stone-800 mb-2">You're clear today!</h3>
              <p className="text-stone-500">All tasks completed. Take a break or add something new.</p>
            </div>
          ) : isSelecting || !todaysTask ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center animate-pulse-soft">
                <Sparkles className="w-10 h-10 text-orange-500" />
              </div>
              <h3 className="text-xl font-semibold text-stone-700 mb-2">Selecting your focus...</h3>
              <p className="text-stone-500">Finding the most important task for today.</p>
            </div>
          ) : (
            <div className="text-center">
              {/* Focus Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 text-sm font-semibold mb-6 border border-orange-200">
                <Target className="w-4 h-4" />
                Today's Focus
              </div>
              
              {/* Task Name */}
              <h2 className="text-2xl md:text-3xl font-bold text-stone-800 mb-6 leading-tight">
                {todaysTask.name}
              </h2>
              
              {/* Task Meta */}
              <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(todaysTask.priority)}`}>
                  {todaysTask.priority === 3 ? "🔥" : todaysTask.priority === 2 ? "⚡" : "🌱"}
                  {todaysTask.priority === 3 ? "High" : todaysTask.priority === 2 ? "Medium" : "Low"} Priority
                </span>
                {todaysTask.deadline && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-600 border border-stone-200">
                    <Calendar className="w-3 h-3" />
                    {new Date(todaysTask.deadline).toLocaleDateString()}
                  </span>
                )}
              </div>
              
              {/* Context Box */}
              <div className="bg-gradient-to-br from-stone-50 to-orange-50/50 rounded-2xl p-4 mb-6 border border-stone-100">
                <p className="text-xs text-stone-400 uppercase tracking-wider font-semibold mb-1">Why this matters</p>
                <p className="text-stone-600">{getContextMessage(todaysTask)}</p>
              </div>

              {/* Complete Button */}
              <button
                onClick={completeTask}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-2xl font-semibold text-lg shadow-lg shadow-orange-200 hover:shadow-xl hover:shadow-orange-300 transition-all active:scale-[0.98]"
              >
                <Check className="w-6 h-6" />
                Mark Complete
              </button>
            </div>
          )}
        </div>

        {/* Stats Summary */}
        {hasTasks && (
          <div className="flex items-center justify-center gap-4 text-sm">
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-soft border border-stone-100">
              <span className="w-2 h-2 rounded-full bg-orange-400" />
              <span className="text-stone-600">{incompleteCount} remaining</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-soft border border-stone-100">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-stone-600">{completedCount} done</span>
            </div>
          </div>
        )}
      </div>

      {/* Add Task Form Modal */}
      {showAddTask && (
        <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4 animate-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-stone-800">Add New Task</h3>
              <button
                onClick={() => setShowAddTask(false)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500 transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">What needs to be done?</label>
                <input
                  type="text"
                  value={newTask.name}
                  onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                  onKeyPress={(e) => e.key === "Enter" && addTask()}
                  placeholder="Enter task name..."
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                  >
                    <option value={3}>🔥 High</option>
                    <option value={2}>⚡ Medium</option>
                    <option value={1}>🌱 Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Impact</label>
                  <select
                    value={newTask.impact}
                    onChange={(e) => setNewTask({ ...newTask, impact: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                  >
                    <option value={3}>High Impact</option>
                    <option value={2}>Medium</option>
                    <option value={1}>Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  <span className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Deadline (optional)
                  </span>
                </label>
                <input
                  type="date"
                  value={newTask.deadline}
                  onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowAddTask(false)}
                  className="flex-1 px-4 py-3 border-2 border-stone-200 rounded-xl text-stone-600 font-medium hover:bg-stone-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={addTask}
                  disabled={!newTask.name.trim()}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-orange-200"
                >
                  <Plus className="w-5 h-5" />
                  Add Task
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Action Bar */}
      {!showAddTask && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#fafaf9] via-[#fafaf9] to-transparent">
          <div className="max-w-xl mx-auto">
            <button
              onClick={() => setShowAddTask(true)}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-stone-800 hover:bg-stone-900 text-white rounded-2xl font-semibold shadow-lg shadow-stone-300 transition-all active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" />
              Add Task
            </button>
          </div>
        </div>
      )}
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
