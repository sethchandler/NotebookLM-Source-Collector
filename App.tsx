import React, { useState, useCallback } from 'react';
import { searchWithGemini } from './services/geminiService';
import type { Source } from './types';
import SearchForm from './components/SearchForm';
import SearchResults from './components/SearchResults';
import SelectedSources from './components/SelectedSources';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LoadingSpinner } from './components/LoadingSpinner';

const App: React.FC = () => {
  const [query, setQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<Source[]>([]);
  const [selectedSources, setSelectedSources] = useState<Source[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSearchTerm, setLastSearchTerm] = useState<string>('');

  const handleSearch = useCallback(async () => {
    if (!query.trim()) {
      setError('Please enter a search term.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setSearchResults([]);
    setLastSearchTerm(query);

    try {
      const sources = await searchWithGemini(query);
      setSearchResults(sources);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  const handleSelectSource = useCallback((source: Source) => {
    setSelectedSources(prev => {
      if (prev.some(s => s.uri === source.uri)) {
        return prev;
      }
      return [...prev, source];
    });
  }, []);

  const handleRemoveSource = useCallback((uri: string) => {
    setSelectedSources(prev => prev.filter(s => s.uri !== uri));
  }, []);

  const handleExport = useCallback(() => {
    if (selectedSources.length === 0) return;

    const fileContent = selectedSources
      .map(source => source.uri)
      .join('\n');

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'notebooklm_sources.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [selectedSources]);

  const selectedSourceUris = new Set(selectedSources.map(s => s.uri));

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 w-full max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold mb-4 text-slate-700">1. Search for Sources</h2>
            <SearchForm
              query={query}
              setQuery={setQuery}
              onSubmit={handleSearch}
              isLoading={isLoading}
            />
             {lastSearchTerm && !isLoading && (
              <p className="text-sm text-slate-500 mt-2 italic">
                You can perform another search to find more sources. Your curated list on the right will be preserved.
              </p>
            )}
            
            {error && <div className="mt-4 text-red-600 bg-red-100 p-3 rounded-md">{error}</div>}

            {isLoading && <LoadingSpinner />}

            {!isLoading && searchResults.length > 0 && (
              <SearchResults 
                results={searchResults} 
                onSelect={handleSelectSource}
                selectedSourceUris={selectedSourceUris}
                searchTerm={lastSearchTerm}
              />
            )}
             {!isLoading && lastSearchTerm && searchResults.length === 0 && !error && (
              <div className="mt-8 text-center text-slate-500 bg-slate-100 p-6 rounded-lg">
                <p className="font-semibold">No results found for "{lastSearchTerm}".</p>
                <p>Try refining your search term for better results.</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <SelectedSources
              sources={selectedSources}
              onRemove={handleRemoveSource}
              onExport={handleExport}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
