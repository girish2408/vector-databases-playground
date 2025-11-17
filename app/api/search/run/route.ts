import { NextRequest, NextResponse } from 'next/server';
import { searchDocuments, SearchStrategy, Document } from '@/app/lib/searches';

// Sample documents for demonstration
const sampleDocuments: Document[] = [
  {
    id: '1',
    text: 'Machine learning is a subset of artificial intelligence that focuses on algorithms.',
    metadata: { category: 'AI', year: 2023 },
  },
  {
    id: '2',
    text: 'Vector databases are specialized databases designed for similarity search.',
    metadata: { category: 'Database', year: 2024 },
  },
  {
    id: '3',
    text: 'Embeddings are dense vector representations of text that capture semantic meaning.',
    metadata: { category: 'AI', year: 2023 },
  },
  {
    id: '4',
    text: 'Neural networks use layers of interconnected nodes to process information.',
    metadata: { category: 'AI', year: 2022 },
  },
  {
    id: '5',
    text: 'Semantic search uses meaning rather than exact keyword matching.',
    metadata: { category: 'Search', year: 2024 },
  },
  {
    id: '6',
    text: 'Chunking strategies help break down large documents into manageable pieces.',
    metadata: { category: 'NLP', year: 2023 },
  },
  {
    id: '7',
    text: 'Cosine similarity measures the angle between two vectors in high-dimensional space.',
    metadata: { category: 'Math', year: 2024 },
  },
  {
    id: '8',
    text: 'RAG (Retrieval Augmented Generation) combines search with language models.',
    metadata: { category: 'AI', year: 2024 },
  },
  {
    id: '9',
    text: 'Tokenization is the process of breaking text into smaller units called tokens.',
    metadata: { category: 'NLP', year: 2023 },
  },
  {
    id: '10',
    text: 'Hybrid search combines keyword and vector search for better results.',
    metadata: { category: 'Search', year: 2024 },
  },
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, strategy, k, filters, lambda, alpha } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const searchStrategy = (strategy || 'topk') as SearchStrategy;
    const topK = k || 5;

    const results = searchDocuments(query, sampleDocuments, searchStrategy, {
      k: topK,
      filters,
      lambda: lambda || 0.5,
      alpha: alpha || 0.5,
    });

    return NextResponse.json({
      success: true,
      results,
      query,
      strategy: searchStrategy,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to perform search' },
      { status: 500 }
    );
  }
}

