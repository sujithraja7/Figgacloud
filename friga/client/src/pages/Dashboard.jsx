import React, { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import TaskColumn from '../components/TaskColumn.jsx';
import CreateTaskModal from '../components/CreateTaskModal.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { getTasks } from '../services/api.js';
import { TASK_STATUS_LIST } from '../utils/constants.js';

/**
 * Main authenticated dashboard with Kanban-style task columns.
 */
const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ── Fetch tasks ────────────────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTasks();
      // Normalise: backend may return { tasks: [...] } or [...] directly
      setTasks(Array.isArray(data) ? data : data.tasks ?? []);
    } catch (err) {
      const msg =
        err.response?.status === 503
          ? 'The server is temporarily unavailable. Please try again shortly.'
          : err.response?.data?.message ||
            'Unable to load your tasks. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ── Task created callback ─────────────────────────────────────────────────
  const handleTaskCreated = useCallback((newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  }, []);

  // ── Status changed callback ───────────────────────────────────────────────
  const handleStatusChange = useCallback((taskId, updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? updatedTask : t))
    );
  }, []);

  // ── Partition tasks by status ─────────────────────────────────────────────
  const tasksByStatus = TASK_STATUS_LIST.reduce((acc, status) => {
    acc[status] = tasks.filter((t) => t.status === status);
    return acc;
  }, {});

  const totalTasks = tasks.length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Page header ─────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              My Tasks
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Plan your work and keep track of your progress.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            id="create-task-btn"
            aria-label="Create new task"
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl shadow-sm shadow-indigo-200 transition-colors focus-visible:outline-indigo-500 self-start sm:self-auto whitespace-nowrap"
          >
            <Plus size={16} strokeWidth={2.5} />
            Create Task
          </button>
        </div>

        {/* ── Main content area ────────────────────────────────────────────── */}
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchTasks} />
        ) : totalTasks === 0 ? (
          <EmptyState
            variant="page"
            onCreateTask={() => setIsModalOpen(true)}
          />
        ) : (
          /* ── Kanban board ─────────────────────────────────────────────── */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TASK_STATUS_LIST.map((status) => (
              <TaskColumn
                key={status}
                status={status}
                tasks={tasksByStatus[status]}
                onStatusChange={handleStatusChange}
                onCreateTask={() => setIsModalOpen(true)}
              />
            ))}
          </div>
        )}

      </main>

      {/* ── Create task modal ────────────────────────────────────────────── */}
      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onTaskCreated={handleTaskCreated}
      />
    </div>
  );
};

export default Dashboard;
