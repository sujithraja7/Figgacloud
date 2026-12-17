// Allowed task statuses — single source of truth for the entire backend
const TASK_STATUSES = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In Progress',
  COMPLETE: 'Complete',
};

const TASK_STATUS_LIST = Object.values(TASK_STATUSES);

module.exports = { TASK_STATUSES, TASK_STATUS_LIST };
