import React from 'react';

const AppointmentCardSkeleton: React.FC = () => {
  return (
    <div className="border border-gray-700 rounded-xl p-5 bg-gray-700/30 animate-pulse">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="h-6 bg-gray-600 rounded w-48 mb-2"></div>
          <div className="h-4 bg-gray-600 rounded w-24 mb-3"></div>
          <div className="h-4 bg-gray-600 rounded w-64"></div>
        </div>
        <div className="h-6 bg-gray-600 rounded-full w-20"></div>
      </div>
    </div>
  );
};

export default AppointmentCardSkeleton;
