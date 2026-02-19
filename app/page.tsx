"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Check, Sparkles, Play, Pause, RotateCcw } from "lucide-react";

interface Task {
  id: string;
  title: string;
  priority: "high" | "medium" | "low";
  completed: boolean;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"tasks" | "schedule" | "focus">("tasks");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [newPriority, setNewPriority] = useState<"high" | "medium" | "low">("medium");
  const [focusTime, setFocusTime] = useState(25 * 60);
  const [isFocusActive, setIsFocusActive] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("apt-tasks");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("apt-tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (!isFocusActive || focusTime <= 0) return;
    const interval = setInterval(() => setFocusTime(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [isFocusActive, focusTime]);

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now().toString(), title: newTask, priority: newPriority, completed: false }]);
    setNewTask("");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => setTasks(tasks.filter(t => t.id !== id));

  const prioritize = () => {
    const weight = { high: 3, medium: 2, low: 1 };
    setTasks([...tasks].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return weight[b.priority] - weight[a.priority];
    }));
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  const hours = Array.from({ length: 10 }, (_, i) => i + 8);

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">AI Productivity</h1>
          <p className="text-slate-600">Smart task management with AI prioritization</p>
        </div>

        <div className="flex gap-2 mb-6 bg-white p-1 rounded-lg shadow-sm border">
          {["tasks", "schedule", "focus"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 px-4 py-2 rounded-md capitalize transition-all ${activeTab === tab ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "tasks" && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm border p-4">
              <div className="flex gap-3 flex-wrap">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addTask()}
                  placeholder="Add a new task..."
                  className="flex-1 min-w-[200px] px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="px-4 py-2 border rounded-lg"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <button onClick={addTask} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800">
                  <Plus size={18} /> Add
                </button>
              </div>
            </div>

            {tasks.length > 0 && (
              <button onClick={prioritize} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-lg">
                <Sparkles size={18} /> AI Prioritize
              </button>
            )}

            <div className="space-y-2">
              {tasks.length === 0 ? (
                <div className="text-center py-12 text-slate-400">No tasks yet. Add one above!</div>
              ) : (
                tasks.map((task) => (
                  <div key={task.id} className={`flex items-center gap-3 p-4 bg-white rounded-lg border ${task.completed ? "opacity-60" : ""}`}>
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${task.completed ? "bg-green-500 border-green-500 text-white" : "border-slate-300"}`}
                    >
                      {task.completed && <Check size={14} />}
                    </button>
                    <span className={`flex-1 ${task.completed ? "line-through text-slate-400" : ""}`}>{task.title}</span>
                    <span className={`px-2 py-1 text-xs rounded-full ${task.priority === "high" ? "bg-red-100 text-red-700" : task.priority === "medium" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                      {task.priority}
                    </span>
                    <button onClick={() => deleteTask(task.id)} className="p-2 text-slate-400 hover:text-red-500">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "schedule" && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-4">Time Blocks</h2>
            <div className="space-y-2">
              {hours.map((hour) => (
                <div key={hour} className="flex items-center gap-4 p-3 rounded-lg border bg-slate-50">
                  <span className="w-16 text-sm font-medium text-slate-600">{hour}:00</span>
                  <span className="flex-1 text-slate-400 text-sm">Click to add block</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "focus" && (
          <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
            <h2 className="text-xl font-semibold mb-6">Focus Mode</h2>
            <div className="text-6xl font-bold text-slate-900 mb-4 font-mono">{formatTime(focusTime)}</div>
            <div className="flex justify-center gap-4">
              <button onClick={() => setIsFocusActive(!isFocusActive)} className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-lg">
                {isFocusActive ? <Pause size={20} /> : <Play size={20} />}
                {isFocusActive ? "Pause" : "Start"}
              </button>
              <button onClick={() => { setIsFocusActive(false); setFocusTime(25 * 60); }} className="flex items-center gap-2 px-6 py-3 bg-slate-100 text-slate-700 rounded-lg">
                <RotateCcw size={20} /> Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
