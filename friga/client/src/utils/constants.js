// Task status constants — the only allowed values
export const TASK_STATUSES = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In Progress',
  COMPLETE: 'Complete',
};

export const TASK_STATUS_LIST = [
  TASK_STATUSES.PLANNED,
  TASK_STATUSES.IN_PROGRESS,
  TASK_STATUSES.COMPLETE,
];

// Visual config per status
export const STATUS_CONFIG = {
  [TASK_STATUSES.PLANNED]: {
    label: 'Planned',
    color: 'blue',
    bgClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
    headerClass: 'border-blue-500',
    badgeClass: 'bg-blue-100 text-blue-800',
  },
  [TASK_STATUSES.IN_PROGRESS]: {
    label: 'In Progress',
    color: 'amber',
    bgClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    headerClass: 'border-amber-500',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  [TASK_STATUSES.COMPLETE]: {
    label: 'Complete',
    color: 'green',
    bgClass: 'bg-green-50 text-green-700 border-green-200',
    dotClass: 'bg-green-500',
    headerClass: 'border-green-500',
    badgeClass: 'bg-green-100 text-green-800',
  },
};

// Local storage keys
export const STORAGE_KEYS = {
  JWT: 'taskflow_jwt',
};
