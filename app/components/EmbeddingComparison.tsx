'use client';

import { useState, useEffect } from 'react';
import CodeBlock from './CodeBlock';

interface EmbeddingModel {
  name: string;
  provider: string;
  dims: number;
  max_input: number;
  cost_per_1m_tokens?: number;
  notes?: string;
}

export default function EmbeddingComparison() {
  const [models, setModels] = useState<EmbeddingModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [optimizeFor, setOptimizeFor] = useState<'cost' | 'quality'>('quality');
  const [tokens, setTokens] = useState(1000000);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/embeddings/compare');
      const data = await response.json();
      if (data.success) {
        setModels(data.models);
      }
    } catch (error) {
      console.error('Error fetching models:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCost = (model: EmbeddingModel) => {
    if (!model.cost_per_1m_tokens) return null;
    return (model.cost_per_1m_tokens * tokens) / 1000000;
  };

  const sortedModels = [...models].sort((a, b) => {
    if (optimizeFor === 'cost') {
      const costA = calculateCost(a) || Infinity;
      const costB = calculateCost(b) || Infinity;
      return costA - costB;
    } else {
      // Optimize for quality: higher dimensions, higher max_input
      const qualityA = a.dims * a.max_input;
      const qualityB = b.dims * b.max_input;
      return qualityB - qualityA;
    }
  });

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-cyan-600 rounded-lg flex items-center justify-center text-xl">
            📦
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Embedding Models Comparison
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Compare embedding models from OpenAI and Google (Gemini). Live data fetched from APIs with fallback to static config.
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Optimize For
            </label>
            <div className="flex gap-2">
          <button
            onClick={() => setOptimizeFor('cost')}
            className={`flex-1 py-2 px-4 rounded-md transition-colors font-medium ${
              optimizeFor === 'cost'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            Cost
          </button>
          <button
            onClick={() => setOptimizeFor('quality')}
            className={`flex-1 py-2 px-4 rounded-md transition-colors font-medium ${
              optimizeFor === 'quality'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            Quality
          </button>
            </div>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tokens (for cost calculation)
            </label>
            <input
              type="number"
              value={tokens}
              onChange={(e) => setTokens(parseInt(e.target.value) || 0)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="1000000"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading models...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700">
                  <th className="border border-gray-300 dark:border-gray-600 p-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Model Name
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Provider
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Dimensions
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Max Input
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Cost/1M Tokens
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Est. Cost
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedModels.map((model, idx) => {
                  const cost = calculateCost(model);
                  return (
                    <tr
                      key={`${model.provider}-${model.name}-${idx}`}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
                    >
                      <td className="border border-gray-300 dark:border-gray-600 p-3 text-sm text-gray-900 dark:text-white font-medium">
                        {model.name}
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          model.provider === 'OpenAI'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                            : 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200'
                        }`}
                      >
                          {model.provider}
                        </span>
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-3 text-sm text-gray-700 dark:text-gray-300">
                        {model.dims}
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-3 text-sm text-gray-700 dark:text-gray-300">
                        {model.max_input.toLocaleString()}
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-3 text-sm text-gray-700 dark:text-gray-300">
                        {model.cost_per_1m_tokens
                          ? `$${model.cost_per_1m_tokens.toFixed(4)}`
                          : 'N/A'}
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-3 text-sm text-gray-700 dark:text-gray-300">
                        {cost !== null ? `$${cost.toFixed(2)}` : 'N/A'}
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-3 text-sm text-gray-600 dark:text-gray-400">
                        {model.notes || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <span>💻</span>
          API Integration Example
        </h3>
        <CodeBlock
          code={`// Fetch embedding models comparison
const response = await fetch('/api/embeddings/compare');
const data = await response.json();

// Use OpenAI embedding
const openaiResponse = await fetch('https://api.openai.com/v1/embeddings', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer \${process.env.OPENAI_API_KEY}\`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'text-embedding-ada-002',
    input: 'Your text here',
  }),
});`}
          language="typescript"
        />
      </div>
    </div>
  );
}

