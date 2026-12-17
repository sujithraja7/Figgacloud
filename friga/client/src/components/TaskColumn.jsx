import React from 'react';
import TaskCard from './TaskCard.jsx';
import EmptyState from './EmptyState.jsx';
import { STATUS_CONFIG } from '../utils/constants.js';

/**
 * A single Kanban column containing task cards for one status.
 *
 * @param {{
 *   status: string,
 *   tasks: object[],
 *   onStatusChange: (taskId: string, updatedTask: object) => void,
 *   onCreateTask: () => void,
 * }}
 */
const TaskColumn = ({ status, tasks, onStatusChange, onCreateTask }) => {
  const config = STATUS_CONFIG[status];

  return (
    <section
      className="flex flex-col min-w-0"
      aria-label={`${status} tasks column`}
    >
      {/* Column header */}
      <div className={`flex items-center gap-2.5 mb-3 pb-3 border-b-2 ${config.headerClass}`}>
        <span
          className={`w-2 h-2 rounded-full ${config.dotClass} flex-shrink-0`}
          aria-hidden="true"
        />
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-600">
          {status}
        </h2>
        <span
          className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${config.badgeClass}`}
          aria-label={`${tasks.length} tasks`}
        >
          {tasks.length}
        </span>
      </div>

      {/* Task list */}
      <div className="flex flex-col gap-3 flex-1">
        {tasks.length === 0 ? (
          <EmptyState
            variant="column"
            status={status}
            onCreateTask={status === 'Planned' ? onCreateTask : undefined}
          />
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>
    </section>
  );
};

export default TaskColumn;
