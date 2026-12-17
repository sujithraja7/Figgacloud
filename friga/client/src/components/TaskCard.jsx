import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { STATUS_CONFIG, TASK_STATUS_LIST } from '../utils/constants.js';
import { updateTaskStatus } from '../services/api.js';

/**
 * Formats an ISO date string to a readable date.
 * @param {string} dateString
 */
const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Individual task card with inline status selector.
 *
 * @param {{ task: object, onStatusChange: (taskId: string, newTask: object) => void }}
 */
const TaskCard = ({ task, onStatusChange }) => {
  const [updating, setUpdating] = useState(false);
  const [localStatus, setLocalStatus] = useState(task.status);
  const [error, setError] = useState(null);

  const config = STATUS_CONFIG[localStatus] || STATUS_CONFIG['Planned'];

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    const previousStatus = localStatus;

    setError(null);
    setLocalStatus(newStatus); // optimistic update
    setUpdating(true);

    try {
      const updatedTask = await updateTaskStatus(task._id, newStatus);
      // Notify parent to move card to correct column
      onStatusChange(task._id, updatedTask);
    } catch {
      // Revert on failure
      setLocalStatus(previousStatus);
      setError('Failed to update status. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <article
      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-150"
      aria-label={`Task: ${task.title}`}
    >
      {/* Title */}
      <h3 className="text-sm font-semibold text-slate-900 leading-snug mb-1 line-clamp-2">
        {task.title}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-slate-500 leading-relaxed mb-3 line-clamp-3">
          {task.description}
        </p>
      )}

      {/* Status selector */}
      <div className="mt-2 mb-3">
        <label htmlFor={`status-${task._id}`} className="sr-only">
          Task status
        </label>
        <div className="relative">
          <span
            className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full ${config.dotClass}`}
            aria-hidden="true"
          />
          <select
            id={`status-${task._id}`}
            value={localStatus}
            onChange={handleStatusChange}
            disabled={updating}
            className={`
              w-full pl-6 pr-3 py-1.5 text-xs font-medium rounded-lg border
              appearance-none cursor-pointer transition-colors
              disabled:opacity-60 disabled:cursor-not-allowed
              focus-visible:outline-indigo-500
              ${config.bgClass}
            `}
            aria-busy={updating}
          >
            {TASK_STATUS_LIST.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {updating && (
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
              <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin inline-block opacity-60" />
            </span>
          )}
        </div>
        {error && (
          <p className="text-xs text-red-600 mt-1" role="alert">
            {error}
          </p>
        )}
      </div>

      {/* Created date */}
      <div className="flex items-center gap-1.5 text-xs text-slate-400">
        <Calendar size={11} />
        <time dateTime={task.createdAt}>
          Created {formatDate(task.createdAt)}
        </time>
      </div>
    </article>
  );
};

export default TaskCard;
