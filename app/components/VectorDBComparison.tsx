'use client';

import { useState, useEffect } from 'react';
import CodeBlock from './CodeBlock';

interface VectorDB {
  name: string;
  type: string;
  onprem: boolean;
  cost_model: string;
  scalability: string;
  features: string[];
  best_for: string[];
  notes: string;
  pricing_tier: string;
}

export default function VectorDBComparison() {
  const [databases, setDatabases] = useState<VectorDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    onprem: false,
    lowestCost: false,
    supportsHybrid: false,
  });

  useEffect(() => {
    fetchDatabases();
  }, []);

  const fetchDatabases = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/vectordb/list');
      const data = await response.json();
      if (data.success) {
        setDatabases(data.databases);
      }
    } catch (error) {
      console.error('Error fetching databases:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDatabases = databases.filter((db) => {
    if (filters.onprem && !db.onprem) return false;
    if (filters.supportsHybrid && !db.features.includes('Hybrid search')) return false;
    return true;
  });

  const sortedDatabases = [...filteredDatabases].sort((a, b) => {
    if (filters.lowestCost) {
      const costOrder: Record<string, number> = { $: 1, $$: 2, $$$: 3 };
      return (costOrder[a.pricing_tier] || 99) - (costOrder[b.pricing_tier] || 99);
    }
    return 0;
  });

  const getRecommended = (db: VectorDB) => {
    // Simple recommendation logic
    if (db.name === 'Pinecone' && !filters.onprem) return true;
    if (db.name === 'Chroma' && filters.onprem) return true;
    if (db.name === 'pgvector' && filters.lowestCost) return true;
    return false;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center text-xl">
            🗄️
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Vector Databases Comparison
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Compare popular vector databases to find the best fit for your use case. Data from editable JSON config.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.onprem}
              onChange={(e) => setFilters({ ...filters, onprem: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">On-premise only</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.lowestCost}
              onChange={(e) => setFilters({ ...filters, lowestCost: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Lowest cost</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.supportsHybrid}
              onChange={(e) => setFilters({ ...filters, supportsHybrid: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Supports hybrid search</span>
          </label>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading databases...</div>
        ) : (
          <div className="space-y-4">
            {sortedDatabases.map((db) => {
              const isRecommended = getRecommended(db);
              return (
                <div
                  key={db.name}
                  className="border border-gray-200 dark:border-gray-800 rounded-lg p-6 bg-gray-50 dark:bg-gray-800 hover:shadow-sm transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                          {db.name}
                        </h3>
                        {isRecommended && (
                          <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 text-xs font-medium rounded">
                            Recommended
                          </span>
                        )}
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded ${
                            db.pricing_tier === '$'
                              ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'
                              : db.pricing_tier === '$$'
                              ? 'bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200'
                              : 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200'
                          }`}
                        >
                          {db.pricing_tier}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {db.type} • {db.cost_model}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${
                          db.onprem
                            ? 'bg-cyan-100 dark:bg-cyan-900 text-cyan-800 dark:text-cyan-200'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                        }`}
                      >
                        {db.onprem ? 'On-premise' : 'Cloud'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Scalability
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{db.scalability}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Best For
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {db.best_for.map((use) => (
                          <span
                            key={use}
                            className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded"
                          >
                            {use}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Features
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {db.features.map((feature) => (
                          <span
                            key={feature}
                            className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded"
                          >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>

                  {db.notes && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 italic">{db.notes}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <span>💻</span>
          Configuration File
        </h3>
        <CodeBlock
          code={`// Edit lib/vectordb.json to update database information
[
  {
    "name": "Pinecone",
    "type": "Managed SaaS",
    "onprem": false,
    "cost_model": "Pay-as-you-go",
    "scalability": "High (billions)",
    "features": ["Hybrid search", "Metadata filters"],
    "best_for": ["Enterprise search"],
    "notes": "Easy with OpenAI/GPT workflows"
  }
]`}
          language="json"
        />
      </div>
    </div>
  );
}

