import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { createTask } from '../services/api.js';
import { TASK_STATUS_LIST } from '../utils/constants.js';

/**
 * Modal for creating a new task.
 *
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onTaskCreated: (task: object) => void,
 * }}
 */
const CreateTaskModal = ({ isOpen, onClose, onTaskCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Planned');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [titleError, setTitleError] = useState('');
  const titleRef = useRef(null);

  // Focus title field when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => titleRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Reset form state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setTitle('');
      setDescription('');
      setStatus('Planned');
      setError(null);
      setTitleError('');
      setSubmitting(false);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isOpen && !submitting) onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, submitting, onClose]);

  const validate = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setTitleError('Task title is required.');
      return false;
    }
    if (trimmed.length > 200) {
      setTitleError('Title must be 200 characters or fewer.');
      return false;
    }
    setTitleError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setError(null);
    setSubmitting(true);

    try {
      const newTask = await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        status,
      });
      onTaskCreated(newTask);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to create task. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Modal card */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100">
          <h2
            id="modal-title"
            className="text-base font-semibold text-slate-900"
          >
            Create New Task
          </h2>
          <button
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors focus-visible:outline-indigo-500 disabled:opacity-40"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="px-6 py-5 space-y-4">

            {/* Global error */}
            {error && (
              <div
                className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* Title field */}
            <div>
              <label
                htmlFor="task-title"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Title <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <input
                ref={titleRef}
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError) setTitleError('');
                }}
                placeholder="What needs to be done?"
                maxLength={200}
                required
                aria-required="true"
                aria-describedby={titleError ? 'title-error' : undefined}
                aria-invalid={!!titleError}
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border transition-colors outline-none
                  focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100
                  ${titleError ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'}
                  placeholder:text-slate-400 text-slate-900`}
              />
              {titleError && (
                <p id="title-error" className="text-xs text-red-600 mt-1" role="alert">
                  {titleError}
                </p>
              )}
            </div>

            {/* Description field */}
            <div>
              <label
                htmlFor="task-description"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Description{' '}
                <span className="text-slate-400 font-normal text-xs">(optional)</span>
              </label>
              <textarea
                id="task-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more detail…"
                rows={3}
                maxLength={1000}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 transition-colors outline-none
                  focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100
                  placeholder:text-slate-400 text-slate-900 resize-none"
              />
            </div>

            {/* Status selector */}
            <div>
              <label
                htmlFor="task-status"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 bg-white outline-none
                  focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100
                  text-slate-900 cursor-pointer"
              >
                {TASK_STATUS_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/60">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-slate-600 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors focus-visible:outline-indigo-500 disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors focus-visible:outline-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating…
                </>
              ) : (
                'Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
