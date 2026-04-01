import { useState, useRef, useEffect, useCallback } from 'react';
import type { AnimeSearchItem } from '../lib/tmdb-types';

interface SearchBarProps {
  readonly autoFocus?: boolean;
  readonly size?: 'default' | 'large';
}

export default function SearchBar({ autoFocus = false, size = 'default' }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<readonly AnimeSearchItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const fetchResults = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Search failed');
        setResults([]);
      } else {
        setResults(data.results);
        setIsOpen(data.results.length > 0);
        if (data.results.length === 0 && q.length >= 2) {
          setError('No anime found. Try a different search.');
        }
      }
    } catch {
      setError('Network error. Please try again.');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleInputChange = (value: string) => {
    setQuery(value);
    setActiveIndex(-1);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchResults(value), 300);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      window.location.href = `/anime/${results[activeIndex].id}`;
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const inputClasses = size === 'large'
    ? 'w-full px-6 py-4 text-lg rounded-xl bg-bg-secondary border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors'
    : 'w-full px-4 py-3 text-base rounded-lg bg-bg-secondary border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors';

  return (
    <div ref={containerRef} className="relative w-full max-w-xl mx-auto" role="combobox" aria-expanded={isOpen}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="Search for an anime..."
          autoFocus={autoFocus}
          className={inputClasses}
          aria-label="Search anime"
          aria-autocomplete="list"
          aria-controls="search-results"
          aria-activedescendant={activeIndex >= 0 ? `result-${activeIndex}` : undefined}
        />
        {isLoading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {!isLoading && query.length > 0 && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
              setIsOpen(false);
              setError(null);
              inputRef.current?.focus();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
            aria-label="Clear search"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {error && !isOpen && (
        <p className="mt-2 text-sm text-text-muted">{error}</p>
      )}

      {isOpen && (
        <ul
          id="search-results"
          role="listbox"
          className="absolute z-50 w-full mt-2 rounded-xl bg-bg-secondary border border-border shadow-2xl overflow-hidden max-h-96 overflow-y-auto"
        >
          {results.map((item, index) => (
            <li
              key={item.id}
              id={`result-${index}`}
              role="option"
              aria-selected={index === activeIndex}
            >
              <a
                href={`/anime/${item.id}`}
                className={`flex items-start gap-3 px-4 py-3 transition-colors ${
                  index === activeIndex ? 'bg-bg-tertiary' : 'hover:bg-bg-tertiary'
                }`}
              >
                {item.posterUrl ? (
                  <img
                    src={item.posterUrl}
                    alt=""
                    className="w-10 h-14 rounded object-cover flex-shrink-0"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-10 h-14 rounded bg-bg-tertiary flex-shrink-0 flex items-center justify-center text-text-muted text-xs">
                    ?
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-medium text-text-primary truncate">{item.name}</span>
                    {item.year && (
                      <span className="text-sm text-text-muted flex-shrink-0">{item.year}</span>
                    )}
                  </div>
                  {item.rating > 0 && (
                    <span className="text-xs text-text-muted">{item.rating}/10</span>
                  )}
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
