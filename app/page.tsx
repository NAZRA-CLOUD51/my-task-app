"use client";

import { useState, useEffect } from "react";

type Priority = "High" | "Medium" | "Low";

interface Task {
  id: number;
  text: string;
  alarmTime: string;
  priority: Priority;
  completed: boolean;
  triggered: boolean;
}

const priorityStyles: Record<
  Priority,
  { badge: string; border: string }
> = {
  High: {
    badge: "bg-red-100 text-red-700",
    border: "border-t-4 border-t-red-500 border-gray-200",
  },
  Medium: {
    badge: "bg-amber-100 text-amber-700",
    border: "border-t-4 border-t-amber-500 border-gray-200",
  },
  Low: {
    badge: "bg-emerald-100 text-emerald-700",
    border: "border-t-4 border-t-emerald-500 border-gray-200",
  },
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [alarmTime, setAlarmTime] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [filter, setFilter] = useState<Priority | "All">("All");
  const [ringingTask, setRingingTask] = useState<Task | null>(null);

  const playAlarmSound = () => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, "0");
      const currentMinutes = String(now.getMinutes()).padStart(2, "0");
      const currentTime = `${currentHours}:${currentMinutes}`;

      setTasks((prevTasks) =>
        prevTasks.map((task) => {
          if (
            task.alarmTime === currentTime &&
            !task.triggered &&
            !task.completed
          ) {
            playAlarmSound();
            setRingingTask(task);
            return { ...task, triggered: true };
          }
          return task;
        })
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newTask: Task = {
      id: Date.now(),
      text: input.trim(),
      alarmTime,
      priority,
      completed: false,
      triggered: false,
    };

    setTasks([...tasks, newTask]);
    setInput("");
    setAlarmTime("");
    setPriority("Medium");
  };

  const toggleTask = (id: number) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id));
    if (ringingTask?.id === id) setRingingTask(null);
  };

  const filteredTasks =
    filter === "All"
      ? tasks
      : tasks.filter((task) => task.priority === filter);

  return (
    <main className="max-w-4xl mx-auto p-4">
      {/* Alarm Banner Alert */}
      {ringingTask && (
        <div className="mb-6 bg-amber-100 border-l-4 border-amber-500 text-amber-900 p-4 rounded-lg shadow flex items-center justify-between animate-pulse">
          <div>
            <p className="font-bold text-lg">⏰ Alarm Ringing!</p>
            <p className="text-sm">
              [{ringingTask.priority} Priority] Task due ({ringingTask.alarmTime}):{" "}
              <strong>{ringingTask.text}</strong>
            </p>
          </div>
          <button
            onClick={() => setRingingTask(null)}
            className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Input Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Create a Task</h1>
        <form onSubmit={addTask} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-gray-700 focus:outline-none focus:border-blue-500"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            aria-label="Task priority"
            className="border border-gray-300 rounded-lg px-3 py-2 text-gray-700 bg-white focus:outline-none focus:border-blue-500"
          >
            <option value="High">🔴 High</option>
            <option value="Medium">🟡 Medium</option>
            <option value="Low">🟢 Low</option>
          </select>
          <input
            type="time"
            value={alarmTime}
            onChange={(e) => setAlarmTime(e.target.value)}
            aria-label="Alarm time"
            className="border border-gray-300 rounded-lg px-4 py-2 text-gray-700 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition"
          >
            Add Card
          </button>
        </form>
      </div>

      {/* Priority Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {(["All", "High", "Medium", "Low"] as const).map((level) => (
          <button
            key={level}
            onClick={() => setFilter(level)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              filter === level
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {/* Card Grid View */}
      {filteredTasks.length === 0 ? (
        <p className="text-center text-gray-400 py-12">
          {tasks.length === 0
            ? "No task cards yet. Create one above!"
            : `No ${filter} priority tasks found.`}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredTasks.map((task) => {
            const style = priorityStyles[task.priority];
            return (
              <div
                key={task.id}
                className={`bg-white rounded-xl shadow-sm border p-5 flex flex-col justify-between transition ${
                  task.completed
                    ? "border-gray-200 opacity-60"
                    : style.border
                }`}
              >
                <div>
                  {/* Top Badges Row */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${style.badge}`}
                    >
                      {task.priority}
                    </span>

                    {task.alarmTime ? (
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          task.triggered
                            ? "bg-gray-100 text-gray-500"
                            : "bg-blue-50 text-blue-600"
                        }`}
                      >
                        ⏰ {task.alarmTime}
                      </span>
                    ) : (
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-50 text-gray-400">
                        No alarm
                      </span>
                    )}
                  </div>

                  {/* Task Text */}
                  <h2
                    className={`text-lg font-semibold mb-4 break-words ${
                      task.completed
                        ? "line-through text-gray-400"
                        : "text-gray-800"
                    }`}
                  >
                    {task.text}
                  </h2>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={`text-sm font-medium ${
                      task.completed
                        ? "text-gray-500 hover:text-gray-700"
                        : "text-green-600 hover:text-green-700"
                    }`}
                  >
                    {task.completed ? "Undo" : "✓ Complete"}
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-red-500 hover:text-red-700 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
