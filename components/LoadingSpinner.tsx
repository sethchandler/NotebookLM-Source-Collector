
import React from 'react';

export const LoadingSpinner: React.FC = () => (
  <div className="mt-8 flex flex-col items-center justify-center text-center text-slate-600 bg-slate-100 p-8 rounded-lg">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
    <p className="text-lg font-semibold">Searching for sources...</p>
    <p className="text-sm">Fetching results from Gemini and resolving final URLs.</p>
  </div>
);