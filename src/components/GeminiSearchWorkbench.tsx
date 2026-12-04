import { useState } from 'react';
import { ArrowUpRight, Globe, Search } from 'lucide-react';
import type { SearchCitation } from '../utils/geminiLabLogic';

const SUGGESTED_QUERIES = [
  'What are the latest developments in Stellar Soroban smart-contract tooling?',
  'Summarize recent NVIDIA CUDA and accelerated Python ecosystem releases.',
  'How do intent-based batch auctions like CoW Protocol mitigate MEV?',
];

export function GeminiSearchWorkbench() {
  const [query, setQuery] = useState<string>('');
  const [answer, setAnswer] = useState<string>('');
  const [citations, setCitations] = useState<SearchCitation[]>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (overrideQuery?: string) => {
    const activeQuery = (overrideQuery ?? query).trim();
    if (!activeQuery || loading) return;

    if (overrideQuery) {
      setQuery(overrideQuery);
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/gemini/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: activeQuery }),
      });

      const data = (await response.json()) as {
        text?: string;
        citations?: SearchCitation[];
        searchQueries?: string[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || `Search request failed (${response.status}).`);
      }

      setAnswer(data.text ?? '');
      setCitations(Array.isArray(data.citations) ? data.citations : []);
      setSearchQueries(Array.isArray(data.searchQueries) ? data.searchQueries : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to complete grounded search.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-6 sm:p-8 space-y-6">
      <div className="border-b border-white/[0.08] pb-6">
        <h2 className="font-display text-xl font-semibold text-[#f4f4f0]">
          Google Search Grounding Explorer
        </h2>
        <p className="mt-1 text-xs text-[#a1a1aa]">
          Queries live web sources via <strong className="text-[#f4f4f0]">gemini-4-hydrogen</strong> and surfaces verified source links from grounding metadata.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch();
        }}
        className="space-y-3"
      >
        <label htmlFor="search-grounding-query" className="block text-xs font-medium text-[#a1a1aa]">
          Ask a real-time or fact-checked question
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="search-grounding-query"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., Latest stable releases in Node.js LTS or PostgreSQL..."
            className="min-h-[44px] flex-1 rounded-md border border-white/[0.12] bg-[#09090b] px-4 py-2.5 text-sm text-[#f4f4f0] placeholder:text-[#52525b] focus:border-white/35 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!query.trim() || loading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#f4f4f0] px-5 py-2.5 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            {loading ? 'Searching web...' : 'Search with Gemini'}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUERIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => void runSearch(item)}
            className="rounded-md border border-white/[0.1] bg-[#09090b] px-3 py-2 text-left text-xs text-[#a1a1aa] transition-colors hover:border-white/25 hover:text-[#f4f4f0] cursor-pointer"
          >
            {item}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-100"
        >
          {error}
        </div>
      )}

      {loading && (
        <div className="rounded-md border border-white/[0.1] bg-[#09090b] p-5 text-xs text-[#93c5fd]">
          Running Google Search retrieval and synthesizing citations with gemini-4-hydrogen...
        </div>
      )}

      {!loading && answer && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-md border border-white/[0.08] bg-[#09090b] p-5 lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#f4f4f0]">Grounded Answer</span>
              <span className="font-mono text-[#71717a]">gemini-4-hydrogen · Google Search</span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#d4d4d8]">
              {answer}
            </p>
            {searchQueries.length > 0 && (
              <p className="border-t border-white/[0.08] pt-3 text-xs text-[#71717a]">
                Search queries: {searchQueries.join(' · ')}
              </p>
            )}
          </div>

          <div className="rounded-md border border-white/[0.08] bg-[#09090b] p-5 lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#93c5fd]">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cited Web Sources ({citations.length})</span>
            </div>
            {citations.length === 0 ? (
              <p className="text-xs text-[#71717a]">
                No external source links were attached to this response.
              </p>
            ) : (
              <ul className="divide-y divide-white/[0.06]">
                {citations.map((cite) => (
                  <li key={cite.uri} className="py-2.5 first:pt-0 last:pb-0">
                    <a
                      href={cite.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-3 text-xs hover:text-[#93c5fd]"
                    >
                      <div>
                        <p className="font-medium text-[#f4f4f0] group-hover:text-[#93c5fd]">
                          {cite.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#71717a]">{cite.domain}</p>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#93c5fd]" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
