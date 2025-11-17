'use client';

import { useState } from 'react';
import CodeBlock from './CodeBlock';

type SearchStrategy = 'topk' | 'mmr' | 'metadata' | 'hybrid' | 'rerank';

interface SearchResult {
  document: {
    id: string;
    text: string;
    metadata?: Record<string, any>;
  };
  score: number;
  rank: number;
}

export default function SearchPlayground() {
  const [query, setQuery] = useState('machine learning and AI');
  const [strategy, setStrategy] = useState<SearchStrategy>('topk');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [k, setK] = useState(5);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/search/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          strategy,
          k,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setResults(data.results);
      }
    } catch (error) {
      console.error('Error performing search:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStrategyExplanation = () => {
    const explanations: Record<SearchStrategy, { title: string; description: string; howItWorks: string; pros: string[]; cons: string[]; useCase: string }> = {
      topk: {
        title: 'Top-K Vector Search',
        description: 'Returns the K most similar documents based purely on cosine similarity between query and document embeddings. Simple and fast, but may return redundant results.',
        howItWorks: 'Calculates cosine similarity between query embedding and all document embeddings, then returns the top K highest-scoring documents.',
        pros: [
          'Fastest search method',
          'Simple to implement',
          'Pure relevance ranking',
          'No additional parameters needed'
        ],
        cons: [
          'May return redundant results',
          'No diversity consideration',
          'All results might be very similar',
          'Doesn\'t filter by metadata'
        ],
        useCase: 'Best for: Simple similarity search, when you want pure relevance, or when speed is critical.'
      },
      mmr: {
        title: 'MMR (Maximal Marginal Relevance)',
        description: 'Balances relevance and diversity by penalizing documents that are too similar to already-selected results. Uses a lambda (λ) parameter to control the trade-off.',
        howItWorks: 'Selects documents using: MMR = λ × relevance - (1-λ) × max_similarity_to_selected. Higher λ prioritizes relevance, lower λ prioritizes diversity.',
        pros: [
          'Prevents redundant results',
          'Balances relevance and diversity',
          'Configurable trade-off (λ parameter)',
          'Better user experience'
        ],
        cons: [
          'More computationally expensive',
          'Requires tuning λ parameter',
          'Slightly slower than Top-K',
          'May exclude highly relevant duplicates'
        ],
        useCase: 'Best for: Search results pages, recommendation systems, or when you need diverse results.'
      },
      metadata: {
        title: 'Metadata-Filtered Search',
        description: 'First filters documents by metadata criteria (category, date, tags, etc.), then performs vector similarity search on the filtered subset.',
        howItWorks: 'Applies metadata filters first, then runs Top-K search on the filtered documents. Combines structured filtering with semantic search.',
        pros: [
          'Precise filtering control',
          'Combines structured + semantic search',
          'Reduces search space',
          'Faster on filtered subset'
        ],
        cons: [
          'Requires metadata to be indexed',
          'May exclude relevant results',
          'Filter criteria must be known',
          'Less flexible than pure vector search'
        ],
        useCase: 'Best for: E-commerce, content management systems, or when you need to filter by categories, dates, or tags.'
      },
      hybrid: {
        title: 'Hybrid Search (BM25 + Vectors)',
        description: 'Combines keyword-based BM25 search with vector similarity search. Uses a weighted combination (alpha parameter) to leverage both exact keyword matching and semantic understanding.',
        howItWorks: 'Runs BM25 (keyword) and vector search in parallel, normalizes scores, then combines: score = α × vector_score + (1-α) × bm25_score.',
        pros: [
          'Best of both worlds',
          'Handles exact matches and semantics',
          'More accurate than either alone',
          'Configurable weighting (alpha)'
        ],
        cons: [
          'Most computationally expensive',
          'Requires both keyword and vector indices',
          'Needs tuning alpha parameter',
          'More complex to implement'
        ],
        useCase: 'Best for: Production search systems, when you need both keyword and semantic matching, or complex search requirements.'
      },
      rerank: {
        title: 'Reranking Search',
        description: 'Uses an initial relevance ranking, then reranks results considering diversity. Simulates LLM-based or cross-encoder reranking with diversity penalties.',
        howItWorks: 'First gets top 2K results by relevance, then reranks by: rerank_score = relevance - diversity_penalty. Penalizes documents too similar to already-selected ones.',
        pros: [
          'High-quality final results',
          'Considers diversity',
          'Simulates advanced reranking',
          'Better than single-pass ranking'
        ],
        cons: [
          'Two-pass algorithm (slower)',
          'More complex implementation',
          'Requires more computation',
          'May be overkill for simple needs'
        ],
        useCase: 'Best for: High-quality search systems, when you can afford extra latency, or when result quality is critical.'
      }
    };
    return explanations[strategy];
  };

  const getStrategyDescription = () => {
    const descriptions: Record<SearchStrategy, string> = {
      topk: 'Returns the top K most similar documents based on cosine similarity.',
      mmr: 'Maximal Marginal Relevance balances relevance and diversity to avoid redundant results.',
      metadata: 'Filters documents by metadata before performing similarity search.',
      hybrid: 'Combines BM25 keyword search with vector similarity for better results.',
      rerank: 'Uses an initial relevance score then reranks with diversity considerations.',
    };
    return descriptions[strategy];
  };

  const getCodeExample = () => {
    const examples: Record<SearchStrategy, string> = {
      topk: `// Top-K vector search
const results = topKSearch(query, documents, ${k});
// Returns top ${k} most similar documents`,

      mmr: `// MMR search
const results = mmrSearch(query, documents, ${k}, 0.5);
// Balances relevance (λ=0.5) with diversity`,

      metadata: `// Metadata-filtered search
const results = metadataFilteredSearch(
  query,
  documents,
  { category: 'AI', year: 2023 },
  ${k}
);`,

      hybrid: `// Hybrid search (BM25 + vectors)
const results = hybridSearch(query, documents, ${k}, 0.5);
// Combines keyword (BM25) and vector search`,

      rerank: `// Reranking search
const results = rerankSearch(query, documents, ${k});
// Initial relevance + diversity reranking`,
    };
    return examples[strategy];
  };

  const explanation = getStrategyExplanation();

  return (
    <div className="space-y-6">
      {/* Strategy Explanation Card */}
      <div className="bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-lg shadow-md border border-teal-200 dark:border-gray-700 p-5">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center text-xl flex-shrink-0">
            🔍
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {explanation.title}
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
              {explanation.description}
            </p>
            <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 rounded-md p-3 mb-4">
              <p className="text-sm font-medium text-slate-700 dark:text-teal-200">
                <span className="font-semibold">How it works:</span> {explanation.howItWorks}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <h4 className="text-sm font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-1">
                  <span>✓</span> Advantages
                </h4>
                <ul className="space-y-1">
                  {explanation.pros.map((pro, idx) => (
                    <li key={idx} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-orange-700 dark:text-orange-400 mb-2 flex items-center gap-1">
                  <span>⚠</span> Limitations
                </h4>
                <ul className="space-y-1">
                  {explanation.cons.map((con, idx) => (
                    <li key={idx} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="text-orange-500 mt-1">•</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 rounded-md p-3">
              <p className="text-sm font-medium text-slate-700 dark:text-teal-200">
                💡 {explanation.useCase}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
        <h2 className="text-2xl font-semibold mb-2 text-gray-900 dark:text-white">
          Search Strategies Playground
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Different search strategies optimize for different goals: pure relevance, diversity, or a combination of both.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search Query
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Enter your search query..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Search Strategy
              </label>
              <select
                value={strategy}
                onChange={(e) => setStrategy(e.target.value as SearchStrategy)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="topk">Top-K Vector Search</option>
                <option value="mmr">MMR (Maximal Marginal Relevance)</option>
                <option value="metadata">Metadata-Filtered Search</option>
                <option value="hybrid">Hybrid Search (BM25 + Vectors)</option>
                <option value="rerank">Reranking Search</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Top K Results
              </label>
              <input
                type="number"
                value={k}
                onChange={(e) => setK(parseInt(e.target.value) || 5)}
                min={1}
                max={10}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>
          </div>

          <button
            onClick={handleSearch}
            disabled={loading || !query.trim()}
            className="w-full py-2.5 px-5 bg-teal-600 text-white font-medium rounded-md hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span>
                Searching...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <span>🔍</span>
                Search
              </span>
            )}
          </button>
        </div>
      </div>

      {results.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Search Results
            </h3>
            <span className="px-3 py-1 bg-teal-600 text-white text-sm font-medium rounded-md">
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </span>
          </div>
          <div className="space-y-4">
            {results.map((result) => (
              <div
                key={result.document.id}
                className="border border-gray-200 dark:border-gray-800 rounded-md p-4 bg-gray-50 dark:bg-gray-800 hover:shadow-sm transition-shadow"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 bg-slate-600 text-white text-xs font-semibold rounded">
                      Rank #{result.rank}
                    </span>
                    <span className="px-2 py-1 bg-teal-600 text-white text-xs font-medium rounded">
                      Score: {result.score.toFixed(4)}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
                  {result.document.text}
                </p>
                {result.document.metadata && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {Object.entries(result.document.metadata).map(([key, value]) => (
                      <span
                        key={key}
                        className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded font-medium"
                      >
                        {key}: {String(value)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <span>💻</span>
          Code Example
        </h3>
        <CodeBlock code={getCodeExample()} language="typescript" />
      </div>
    </div>
  );
}

