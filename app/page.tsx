'use client';

import { useState } from 'react';
import SplitterPlayground from './components/SplitterPlayground';
import SearchPlayground from './components/SearchPlayground';
import EmbeddingComparison from './components/EmbeddingComparison';
import VectorDBComparison from './components/VectorDBComparison';

type Tab = 'splitters' | 'search' | 'embeddings' | 'vectordb';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('splitters');

  const tabs = [
    { id: 'splitters' as Tab, label: 'Splitters', icon: '✂️' },
    { id: 'search' as Tab, label: 'Search Strategies', icon: '🔍' },
    { id: 'embeddings' as Tab, label: 'Embeddings', icon: '📦' },
    { id: 'vectordb' as Tab, label: 'Vector DBs', icon: '🗄️' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'splitters':
        return <SplitterPlayground />;
      case 'search':
        return <SearchPlayground />;
      case 'embeddings':
        return <EmbeddingComparison />;
      case 'vectordb':
        return <VectorDBComparison />;
      default:
        return <SplitterPlayground />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-teal-50/10 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 shadow-md border-b border-slate-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-teal-500/20 backdrop-blur-sm rounded-lg flex items-center justify-center text-xl">
              📚
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">
                Vector Playground
              </h1>
              <p className="text-slate-200 text-sm">
                Interactive exploration of text processing, search, and vector technologies
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto py-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-all duration-200 rounded-md ${
                  activeTab === tab.id
                    ? 'bg-slate-700 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-t border-gray-200 dark:border-gray-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            <span className="font-medium">Vector Playground</span> - Built with Next.js, TailwindCSS, and TypeScript
          </p>
        </div>
      </footer>
    </div>
  );
}

