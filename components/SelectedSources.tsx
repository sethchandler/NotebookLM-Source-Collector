
import React from 'react';
import type { Source } from '../types';

interface SelectedSourcesProps {
  sources: Source[];
  onRemove: (uri: string) => void;
  onExport: () => void;
}

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
  </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 9.707a1 1 0 011.414 0L9 11.086V3a1 1 0 112 0v8.086l1.293-1.379a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);


const SelectedSources: React.FC<SelectedSourcesProps> = ({ sources, onRemove, onExport }) => {
  const formatUrlForDisplay = (urlString: string) => {
    try {
        const url = new URL(urlString);
        // remove www. for brevity and return the hostname
        return url.hostname.replace(/^www\./, '');
    } catch (error) {
        // Fallback for invalid URLs or redirect links that couldn't be resolved
        if (urlString.includes('vertexaisearch')) {
            return 'Redirecting link...';
        }
        return urlString;
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm sticky top-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-slate-700">2. Curated List</h2>
        <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-2.5 py-0.5 rounded-full">{sources.length}</span>
      </div>
      <div className="mb-4">
          <button
            onClick={onExport}
            disabled={sources.length === 0}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-200 text-lg"
          >
           <DownloadIcon />
            <span>Export as .txt</span>
          </button>
      </div>
      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
        {sources.length === 0 ? (
          <div className="text-center text-slate-500 py-10 bg-slate-50 rounded-md">
            <p>Your selected sources will appear here.</p>
            <p className="text-sm">Add results from your search to build your list.</p>
          </div>
        ) : (
          sources.map((source, index) => (
            <div key={source.uri} className="bg-slate-50 p-3 rounded-md flex items-center justify-between gap-3 border border-slate-200">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-700 truncate" title={source.title}>{index + 1}. {source.title}</p>
                <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline truncate block" title={source.uri}>
                  {formatUrlForDisplay(source.uri)}
                </a>
              </div>
              <button
                onClick={() => onRemove(source.uri)}
                className="p-2 text-red-500 bg-red-100 rounded-full hover:bg-red-200 hover:text-red-700 transition-colors duration-200"
                aria-label={`Remove ${source.title}`}
              >
                <TrashIcon />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SelectedSources;