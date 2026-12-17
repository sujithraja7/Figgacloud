import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Error state shown when tasks cannot be loaded.
 *
 * @param {{ message?: string, onRetry?: () => void }}
 */
const ErrorState = ({
  message = 'Unable to load your tasks. Please try again.',
  onRetry,
}) => {
  return (
    <div
      className="flex flex-col items-center justify-center py-20 text-center"
      role="alert"
    >
      <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
        <AlertTriangle size={22} className="text-red-400" />
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-1">
        Something went wrong
      </h3>
      <p className="text-sm text-slate-400 mb-5 max-w-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors shadow-sm focus-visible:outline-indigo-500"
        >
          <RefreshCw size={14} />
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorState;
