import React from 'react';

/**
 * Skeleton loading state shown while tasks are being fetched.
 */
const SkeletonCard = () => (
  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
    <div className="skeleton h-3.5 w-3/4 mb-2" />
    <div className="skeleton h-3 w-full mb-1" />
    <div className="skeleton h-3 w-2/3 mb-4" />
    <div className="skeleton h-7 w-28 mb-3 rounded-lg" />
    <div className="skeleton h-3 w-24" />
  </div>
);

const SkeletonColumn = () => (
  <div className="flex flex-col">
    <div className="flex items-center gap-2 mb-3 pb-3 border-b-2 border-slate-200">
      <div className="skeleton w-2 h-2 rounded-full" />
      <div className="skeleton h-3 w-20 rounded" />
      <div className="skeleton ml-auto h-5 w-6 rounded-full" />
    </div>
    <div className="flex flex-col gap-3">
      <SkeletonCard />
      <SkeletonCard />
    </div>
  </div>
);

/**
 * Full-page loading state with skeleton columns.
 */
const LoadingState = () => {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-3 gap-6"
      aria-busy="true"
      aria-label="Loading tasks"
      role="status"
    >
      <SkeletonColumn />
      <SkeletonColumn />
      <SkeletonColumn />
    </div>
  );
};

export default LoadingState;
