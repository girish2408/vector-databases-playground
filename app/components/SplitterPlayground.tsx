'use client';

import { useState } from 'react';
import Slider from './Slider';
import CodeBlock from './CodeBlock';

type SplitterType = 'fixed' | 'sentence' | 'token' | 'recursive' | 'paragraph' | 'markdown';

interface Chunk {
  text: string;
  index: number;
  start: number;
  end: number;
}

export default function SplitterPlayground() {
  const [text, setText] = useState(`Machine learning is transforming how we interact with technology. It enables computers to learn from data without being explicitly programmed. 

Vector databases are specialized databases designed for storing and searching high-dimensional vectors. They're essential for similarity search, recommendation systems, and AI applications.

Embeddings capture semantic meaning by converting text into dense vector representations. These vectors can be compared using cosine similarity to find related content.

Chunking strategies help break down large documents into manageable pieces. Different strategies work better for different types of content.`);
  
  const [splitterType, setSplitterType] = useState<SplitterType>('fixed');
  const [chunkSize, setChunkSize] = useState(100);
  const [chunkOverlap, setChunkOverlap] = useState(20);
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedChunkIndex, setSelectedChunkIndex] = useState<number | null>(null);

  const handleSplit = async () => {
    if (!text.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/split/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          type: splitterType,
          chunkSize,
          chunkOverlap,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setChunks(data.chunks);
      }
    } catch (error) {
      console.error('Error splitting text:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStrategyExplanation = () => {
    const explanations: Record<SplitterType, { title: string; description: string; pros: string[]; cons: string[]; useCase: string }> = {
      fixed: {
        title: 'Fixed-Size Character Splitter',
        description: 'Splits text into chunks of exactly the specified character count. This is the simplest and fastest splitting method, but may break words or sentences mid-way.',
        pros: [
          'Fastest processing time',
          'Predictable chunk sizes',
          'No dependencies on NLP libraries',
          'Works well for uniform text'
        ],
        cons: [
          'May split words or sentences',
          'Doesn\'t respect semantic boundaries',
          'Can break context mid-sentence',
          'Not ideal for natural language'
        ],
        useCase: 'Best for: Code, structured data, or when you need exact size control regardless of content structure.'
      },
      sentence: {
        title: 'Sentence-Based Splitter',
        description: 'Uses natural language processing to identify sentence boundaries and splits text at sentence ends. Respects chunk size limits while preserving sentence integrity.',
        pros: [
          'Preserves sentence boundaries',
          'Maintains semantic coherence',
          'Better for NLP tasks',
          'More readable chunks'
        ],
        cons: [
          'Requires NLP library (natural)',
          'Slightly slower than fixed-size',
          'Sentence length varies',
          'May create uneven chunk sizes'
        ],
        useCase: 'Best for: Natural language documents, articles, essays, or any text where sentence structure matters.'
      },
      token: {
        title: 'Token-Based Splitter',
        description: 'Splits text based on token count using GPT-3.5 token approximation. This ensures chunks fit within LLM token limits, making it ideal for AI/ML workflows.',
        pros: [
          'Respects LLM token limits',
          'Optimal for AI/ML pipelines',
          'Accurate token counting',
          'Prevents token overflow'
        ],
        cons: [
          'Requires tokenizer library',
          'Slightly more complex',
          'Token count ≠ character count',
          'May split mid-word'
        ],
        useCase: 'Best for: Preparing text for LLM APIs (OpenAI, Anthropic), RAG systems, or when token limits are critical.'
      },
      recursive: {
        title: 'Recursive Splitter',
        description: 'Intelligently tries multiple separators in hierarchical order: paragraphs (\\n\\n), lines (\\n), sentences (.), and spaces. Falls back to smaller separators if larger ones don\'t fit.',
        pros: [
          'Most intelligent splitting',
          'Respects document structure',
          'Handles various formats',
          'Optimal chunk boundaries'
        ],
        cons: [
          'Most complex algorithm',
          'Slower than simpler methods',
          'Requires multiple passes',
          'Can be overkill for simple text'
        ],
        useCase: 'Best for: Mixed-format documents, markdown files, or when you want the best possible chunk boundaries.'
      },
      paragraph: {
        title: 'Paragraph-Based Splitter',
        description: 'Splits text at paragraph boundaries (double newlines). Preserves paragraph structure and maintains semantic coherence within each chunk.',
        pros: [
          'Preserves paragraph structure',
          'Maintains semantic coherence',
          'Simple and fast',
          'Good for structured documents'
        ],
        cons: [
          'Requires paragraph breaks',
          'Paragraph length varies greatly',
          'May create very large chunks',
          'Not ideal for single-paragraph text'
        ],
        useCase: 'Best for: Articles, blog posts, reports, or any document with clear paragraph structure.'
      },
      markdown: {
        title: 'Markdown-Aware Splitter',
        description: 'Splits markdown documents respecting headers, code blocks, and lists. Preserves markdown structure while maintaining chunk size limits.',
        pros: [
          'Respects markdown structure',
          'Preserves headers and sections',
          'Handles code blocks properly',
          'Maintains document hierarchy'
        ],
        cons: [
          'Markdown-specific',
          'Requires markdown formatting',
          'Slightly more complex',
          'May not work well for plain text'
        ],
        useCase: 'Best for: Markdown documents, README files, documentation, or any markdown-formatted content.'
      }
    };
    return explanations[splitterType];
  };

  const getCodeExample = () => {
    const examples: Record<SplitterType, string> = {
      fixed: `// Fixed-size character splitter
const chunks = fixedSizeSplitter(text, ${chunkSize}, ${chunkOverlap});
// Splits text into fixed-size chunks by character count`,

      sentence: `// Sentence-based splitter
const chunks = sentenceSplitter(text, ${chunkSize}, ${chunkOverlap});
// Splits text at sentence boundaries, respects chunk size`,

      token: `// Token-based splitter
const chunks = tokenSplitter(text, ${chunkSize}, ${chunkOverlap});
// Splits text based on token count (GPT-3.5 approximation)`,

      recursive: `// Recursive splitter
const chunks = recursiveSplitter(text, ${chunkSize}, ${chunkOverlap});
// Tries separators in order: ["\\n\\n", "\\n", ".", " "]`,

      paragraph: `// Paragraph-based splitter
const chunks = paragraphSplitter(text, ${chunkSize}, ${chunkOverlap});
// Splits at paragraph boundaries (double newlines)`,

      markdown: `// Markdown-aware splitter
const chunks = markdownSplitter(text, ${chunkSize}, ${chunkOverlap});
// Respects markdown headers, code blocks, and structure`,
    };
    return examples[splitterType];
  };

  const explanation = getStrategyExplanation();

  return (
    <div className="space-y-6">
      {/* Strategy Explanation Card */}
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-800 dark:to-gray-900 rounded-lg shadow-md border border-slate-200 dark:border-gray-700 p-5">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-slate-600 rounded-lg flex items-center justify-center text-xl flex-shrink-0">
            📚
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {explanation.title}
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
              {explanation.description}
            </p>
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
          Splitters Playground
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Text splitters break documents into smaller chunks for processing. Different strategies work better for different content types.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Document Text
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-40 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Paste your document here..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Splitter Strategy
            </label>
            <select
              value={splitterType}
              onChange={(e) => setSplitterType(e.target.value as SplitterType)}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="fixed">Fixed-size Character Splitter</option>
              <option value="sentence">Sentence-based Splitter</option>
              <option value="token">Token-based Splitter</option>
              <option value="recursive">Recursive Splitter</option>
              <option value="paragraph">Paragraph-based Splitter</option>
              <option value="markdown">Markdown-aware Splitter</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Slider
              label="Chunk Size"
              value={chunkSize}
              min={10}
              max={500}
              step={10}
              onChange={setChunkSize}
              unit="chars"
            />
            <Slider
              label="Chunk Overlap"
              value={chunkOverlap}
              min={0}
              max={chunkSize}
              step={5}
              onChange={setChunkOverlap}
              unit="chars"
            />
          </div>

          <button
            onClick={handleSplit}
            disabled={loading || !text.trim()}
            className="w-full py-2.5 px-5 bg-slate-700 text-white font-medium rounded-md hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span>
                Splitting...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <span>✂️</span>
                Split Text
              </span>
            )}
          </button>
        </div>
      </div>

      {chunks.length > 0 && (
        <div className="space-y-6">
          {/* Highlighted Text View */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Text with Chunk Highlights
              </h3>
              <span className="px-3 py-1 bg-slate-600 text-white text-sm font-medium rounded-md">
                {chunks.length} {chunks.length === 1 ? 'chunk' : 'chunks'}
              </span>
            </div>
            <div className="bg-gray-50 dark:bg-gray-950 rounded-md p-4 border border-gray-200 dark:border-gray-800 max-h-[400px] overflow-y-auto">
              <pre className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words font-mono leading-relaxed">
                {text.split('').map((char, idx) => {
                  const chunk = chunks.find(c => idx >= c.start && idx < c.end);
                  if (!chunk) {
                    return <span key={idx}>{char}</span>;
                  }
                  
                  const chunkIdx = chunk.index;
                  const colors = [
                    { bg: 'bg-blue-200 dark:bg-blue-900/40', border: 'border-blue-400 dark:border-blue-600', text: 'text-blue-900 dark:text-blue-100' },
                    { bg: 'bg-green-200 dark:bg-green-900/40', border: 'border-green-400 dark:border-green-600', text: 'text-green-900 dark:text-green-100' },
                    { bg: 'bg-yellow-200 dark:bg-yellow-900/40', border: 'border-yellow-400 dark:border-yellow-600', text: 'text-yellow-900 dark:text-yellow-100' },
                    { bg: 'bg-purple-200 dark:bg-purple-900/40', border: 'border-purple-400 dark:border-purple-600', text: 'text-purple-900 dark:text-purple-100' },
                    { bg: 'bg-pink-200 dark:bg-pink-900/40', border: 'border-pink-400 dark:border-pink-600', text: 'text-pink-900 dark:text-pink-100' },
                    { bg: 'bg-cyan-200 dark:bg-cyan-900/40', border: 'border-cyan-400 dark:border-cyan-600', text: 'text-cyan-900 dark:text-cyan-100' },
                    { bg: 'bg-orange-200 dark:bg-orange-900/40', border: 'border-orange-400 dark:border-orange-600', text: 'text-orange-900 dark:text-orange-100' },
                    { bg: 'bg-indigo-200 dark:bg-indigo-900/40', border: 'border-indigo-400 dark:border-indigo-600', text: 'text-indigo-900 dark:text-indigo-100' },
                  ];
                  const colorIdx = chunkIdx % colors.length;
                  const isSelected = selectedChunkIndex === chunkIdx;
                  const color = colors[colorIdx];
                  
                  return (
                    <span
                      key={idx}
                      onClick={() => setSelectedChunkIndex(chunkIdx)}
                      className={`${color.bg} ${isSelected ? color.border + ' border-2' : ''} cursor-pointer hover:opacity-90 transition-all px-0.5 rounded-sm`}
                      title={`Chunk #${chunkIdx + 1}`}
                    >
                      {char === ' ' ? '\u00A0' : char}
                    </span>
                  );
                })}
              </pre>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {chunks.map((chunk, idx) => {
                const colors = [
                  { bg: 'bg-blue-200 dark:bg-blue-900/40', border: 'border-blue-400 dark:border-blue-600', name: 'Blue' },
                  { bg: 'bg-green-200 dark:bg-green-900/40', border: 'border-green-400 dark:border-green-600', name: 'Green' },
                  { bg: 'bg-yellow-200 dark:bg-yellow-900/40', border: 'border-yellow-400 dark:border-yellow-600', name: 'Yellow' },
                  { bg: 'bg-purple-200 dark:bg-purple-900/40', border: 'border-purple-400 dark:border-purple-600', name: 'Purple' },
                  { bg: 'bg-pink-200 dark:bg-pink-900/40', border: 'border-pink-400 dark:border-pink-600', name: 'Pink' },
                  { bg: 'bg-cyan-200 dark:bg-cyan-900/40', border: 'border-cyan-400 dark:border-cyan-600', name: 'Cyan' },
                  { bg: 'bg-orange-200 dark:bg-orange-900/40', border: 'border-orange-400 dark:border-orange-600', name: 'Orange' },
                  { bg: 'bg-indigo-200 dark:bg-indigo-900/40', border: 'border-indigo-400 dark:border-indigo-600', name: 'Indigo' },
                ];
                const colorIdx = idx % colors.length;
                const isSelected = selectedChunkIndex === chunk.index;
                
                return (
                  <button
                    key={chunk.index}
                    onClick={() => setSelectedChunkIndex(chunk.index)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      isSelected
                        ? `${colors[colorIdx].bg} ${colors[colorIdx].border} border-2 shadow-md`
                        : `${colors[colorIdx].bg} hover:opacity-80`
                    }`}
                  >
                    Chunk #{chunk.index + 1} ({chunk.text.length} chars)
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Chunk Detail Box */}
          {selectedChunkIndex !== null && chunks[selectedChunkIndex] && (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Selected Chunk Details
                </h3>
                <button
                  onClick={() => setSelectedChunkIndex(null)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-slate-600 text-white text-sm font-semibold rounded-md">
                    Chunk #{chunks[selectedChunkIndex].index + 1}
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Position: {chunks[selectedChunkIndex].start} - {chunks[selectedChunkIndex].end}
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Length: {chunks[selectedChunkIndex].text.length} characters
                  </span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-950 rounded-md p-4 border border-gray-200 dark:border-gray-800 max-h-[300px] overflow-y-auto">
                  <pre className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words font-mono leading-relaxed">
                    {chunks[selectedChunkIndex].text}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <span>💻</span>
          Code Example
        </h3>
        <CodeBlock code={getCodeExample()} language="typescript" />
      </div>
    </div>
  );
}

