import React from 'react';
import type { Source } from '../types';

interface SearchResultsProps {
  results: Source[];
  onSelect: (source: Source) => void;
  selectedSourceUris: Set<string>;
  searchTerm: string;
}

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
);


const SearchResults: React.FC<SearchResultsProps> = ({ results, onSelect, selectedSourceUris, searchTerm }) => {
  return (
    <div className="mt-8">
      <h3 className="text-xl font-bold mb-4 text-slate-600">Results for "{searchTerm}"</h3>
      <div className="space-y-3">
        {results.map((source) => {
          const isSelected = selectedSourceUris.has(source.uri);
          return (
            <div key={source.uri} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-start justify-between gap-4 transition-all duration-200 hover:shadow-md">
              <div className="flex-1 min-w-0">
                <a
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-700 hover:underline text-lg"
                  title={source.title}
                >
                  {source.title}
                </a>
                <p className="text-sm text-slate-600 mt-2">{source.snippet}</p>
              </div>
              <button
                onClick={() => onSelect(source)}
                disabled={isSelected}
                className={`flex-shrink-0 self-center flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${
                  isSelected 
                    ? 'bg-green-100 text-green-700 cursor-default' 
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                }`}
              >
                {isSelected ? <CheckIcon /> : <PlusIcon />}
                <span>{isSelected ? 'Added' : 'Add to List'}</span>
              </button>
            </div>
          )
        })}
      </div>
    </div>
  );
};

export default SearchResults;
