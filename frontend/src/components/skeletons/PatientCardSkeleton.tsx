import React from 'react';

const PatientCardSkeleton: React.FC = () => {
  return (
    <div className="border border-gray-700 rounded-lg p-4 bg-gray-800/50 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="flex-1">
          <div className="h-5 bg-gray-600 rounded w-40 mb-2"></div>
          <div className="h-4 bg-gray-600 rounded w-56 mb-1"></div>
          <div className="h-4 bg-gray-600 rounded w-32"></div>
        </div>
        <div className="h-4 bg-gray-600 rounded w-24"></div>
      </div>
    </div>
  );
};

export default PatientCardSkeleton;
