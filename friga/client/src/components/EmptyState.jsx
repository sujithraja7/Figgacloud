import React from 'react';
import { ClipboardList, Plus } from 'lucide-react';

/**
 * Empty state component used in two variants:
 *
 * - "page"   → shown when the user has zero tasks at all
 * - "column" → shown inside an empty Kanban column
 *
 * @param {{
 *   variant?: 'page' | 'column',
 *   status?: string,
 *   onCreateTask?: () => void,
 * }}
 */
const EmptyState = ({ variant = 'column', status, onCreateTask }) => {
  if (variant === 'page') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
          <ClipboardList size={26} className="text-indigo-400" />
        </div>
        <h3 className="text-base font-semibold text-slate-700 mb-1">
          No tasks yet
        </h3>
        <p className="text-sm text-slate-400 mb-5 max-w-xs">
          Create your first task and start tracking your progress.
        </p>
        {onCreateTask && (
          <button
            onClick={onCreateTask}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors focus-visible:outline-indigo-500"
          >
            <Plus size={15} />
            Create Task
          </button>
        )}
      </div>
    );
  }

  // Column variant — compact
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 rounded-xl border border-dashed border-slate-200 text-center bg-slate-50/50">
      <p className="text-xs font-medium text-slate-400">No tasks here</p>
      {status === 'Planned' && onCreateTask && (
        <button
          onClick={onCreateTask}
          className="mt-2 text-xs text-indigo-500 hover:text-indigo-700 font-medium transition-colors focus-visible:outline-indigo-500"
        >
          + Add one
        </button>
      )}
    </div>
  );
};

export default EmptyState;
