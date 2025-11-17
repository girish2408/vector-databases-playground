// @ts-ignore - wink-bm25-text-search doesn't have TypeScript definitions
import bm25 from 'wink-bm25-text-search';

export type SearchStrategy = 'topk' | 'mmr' | 'metadata' | 'hybrid' | 'rerank';

export interface Document {
  id: string;
  text: string;
  embedding?: number[];
  metadata?: Record<string, any>;
}

export interface SearchResult {
  document: Document;
  score: number;
  rank: number;
}

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Generate a simple embedding vector from text (simulation)
 */
function generateEmbedding(text: string): number[] {
  // Simple hash-based embedding simulation
  const words = text.toLowerCase().split(/\s+/);
  const embedding = new Array(128).fill(0);
  
  words.forEach((word, i) => {
    let hash = 0;
    for (let j = 0; j < word.length; j++) {
      hash = ((hash << 5) - hash) + word.charCodeAt(j);
      hash = hash & hash;
    }
    embedding[Math.abs(hash) % 128] += 1 / (i + 1);
  });
  
  // Normalize
  const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => norm > 0 ? val / norm : 0);
}

/**
 * Top-k vector search
 */
export function topKSearch(
  query: string,
  documents: Document[],
  k: number = 5
): SearchResult[] {
  const queryEmbedding = generateEmbedding(query);
  
  const results = documents
    .map(doc => {
      const docEmbedding = doc.embedding || generateEmbedding(doc.text);
      const score = cosineSimilarity(queryEmbedding, docEmbedding);
      return {
        document: doc,
        score,
        rank: 0,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((result, index) => ({
      ...result,
      rank: index + 1,
    }));

  return results;
}

/**
 * MMR (Maximal Marginal Relevance) search
 */
export function mmrSearch(
  query: string,
  documents: Document[],
  k: number = 5,
  lambda: number = 0.5
): SearchResult[] {
  const queryEmbedding = generateEmbedding(query);
  const results: SearchResult[] = [];
  const selected = new Set<number>();
  
  // Calculate relevance scores
  const relevanceScores = documents.map((doc, idx) => {
    const docEmbedding = doc.embedding || generateEmbedding(doc.text);
    return {
      index: idx,
      score: cosineSimilarity(queryEmbedding, docEmbedding),
      embedding: docEmbedding,
    };
  });

  // Select first document (highest relevance)
  const first = relevanceScores.sort((a, b) => b.score - a.score)[0];
  results.push({
    document: documents[first.index],
    score: first.score,
    rank: 1,
  });
  selected.add(first.index);

  // Select remaining documents using MMR
  for (let i = 1; i < k && i < documents.length; i++) {
    let bestScore = -Infinity;
    let bestIdx = -1;

    relevanceScores.forEach(({ index, score, embedding }) => {
      if (selected.has(index)) return;

      // Calculate max similarity to already selected documents
      let maxSimilarity = 0;
      results.forEach(result => {
        const resultEmbedding = result.document.embedding || generateEmbedding(result.document.text);
        const similarity = cosineSimilarity(embedding, resultEmbedding);
        maxSimilarity = Math.max(maxSimilarity, similarity);
      });

      // MMR score
      const mmrScore = lambda * score - (1 - lambda) * maxSimilarity;
      
      if (mmrScore > bestScore) {
        bestScore = mmrScore;
        bestIdx = index;
      }
    });

    if (bestIdx >= 0) {
      const selectedDoc = relevanceScores.find(r => r.index === bestIdx);
      results.push({
        document: documents[bestIdx],
        score: selectedDoc!.score,
        rank: i + 1,
      });
      selected.add(bestIdx);
    }
  }

  return results;
}

/**
 * Metadata-filtered search
 */
export function metadataFilteredSearch(
  query: string,
  documents: Document[],
  filters: Record<string, any>,
  k: number = 5
): SearchResult[] {
  // Filter documents by metadata
  const filteredDocs = documents.filter(doc => {
    if (!doc.metadata) return false;
    
    return Object.entries(filters).every(([key, value]) => {
      return doc.metadata![key] === value;
    });
  });

  return topKSearch(query, filteredDocs, k);
}

/**
 * Hybrid search (BM25 + vectors)
 */
export function hybridSearch(
  query: string,
  documents: Document[],
  k: number = 5,
  alpha: number = 0.5
): SearchResult[] {
  // BM25 search
  const bm25Engine = bm25();
  documents.forEach((doc, idx) => {
    bm25Engine.addDoc(doc.text, idx);
  });
  bm25Engine.consolidate();
  
  const bm25Results = bm25Engine.search(query);
  const bm25Scores = new Map<number, number>();
  bm25Results.forEach((result: any) => {
    bm25Scores.set(result[0], result[1]);
  });

  // Normalize BM25 scores
  const maxBM25 = Math.max(...Array.from(bm25Scores.values()));
  const minBM25 = Math.min(...Array.from(bm25Scores.values()));
  const bm25Range = maxBM25 - minBM25 || 1;

  // Vector search
  const queryEmbedding = generateEmbedding(query);
  const vectorScores = documents.map((doc, idx) => {
    const docEmbedding = doc.embedding || generateEmbedding(doc.text);
    return {
      index: idx,
      score: cosineSimilarity(queryEmbedding, docEmbedding),
    };
  });

  // Normalize vector scores
  const maxVector = Math.max(...vectorScores.map(v => v.score));
  const minVector = Math.min(...vectorScores.map(v => v.score));
  const vectorRange = maxVector - minVector || 1;

  // Combine scores
  const combined = documents.map((doc, idx) => {
    const bm25Score = (bm25Scores.get(idx) || 0 - minBM25) / bm25Range;
    const vectorScore = (vectorScores[idx].score - minVector) / vectorRange;
    const combinedScore = alpha * vectorScore + (1 - alpha) * bm25Score;
    
    return {
      document: doc,
      score: combinedScore,
      rank: 0,
    };
  });

  return combined
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((result, index) => ({
      ...result,
      rank: index + 1,
    }));
}

/**
 * Reranking search (simulated with relevance + diversity)
 */
export function rerankSearch(
  query: string,
  documents: Document[],
  k: number = 5
): SearchResult[] {
  const queryEmbedding = generateEmbedding(query);
  
  // Initial relevance scores
  const initialResults = documents
    .map((doc, idx) => {
      const docEmbedding = doc.embedding || generateEmbedding(doc.text);
      const relevance = cosineSimilarity(queryEmbedding, docEmbedding);
      
      // Add diversity noise (simulation)
      const diversityNoise = Math.random() * 0.1;
      
      return {
        document: doc,
        score: relevance + diversityNoise,
        rank: 0,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, k * 2); // Get more candidates

  // Rerank with diversity penalty
  const reranked: SearchResult[] = [];
  const selected = new Set<number>();
  
  // Add first result
  const first = initialResults[0];
  reranked.push({
    ...first,
    rank: 1,
  });
  selected.add(documents.indexOf(first.document));

  // Rerank remaining with diversity consideration
  for (let i = 1; i < k && i < initialResults.length; i++) {
    let bestScore = -Infinity;
    let bestDocument: Document | null = null;
    let bestIdx = -1;

    initialResults.forEach(result => {
      const idx = documents.indexOf(result.document);
      if (selected.has(idx)) return;

      // Calculate diversity penalty
      let diversityPenalty = 0;
      reranked.forEach(selectedResult => {
        const selectedEmbedding = selectedResult.document.embedding || 
          generateEmbedding(selectedResult.document.text);
        const resultEmbedding = result.document.embedding || 
          generateEmbedding(result.document.text);
        const similarity = cosineSimilarity(selectedEmbedding, resultEmbedding);
        diversityPenalty += similarity * 0.2;
      });

      const rerankScore = result.score - diversityPenalty;
      
      if (rerankScore > bestScore) {
        bestScore = rerankScore;
        bestDocument = result.document;
        bestIdx = idx;
      }
    });

    if (bestDocument && bestIdx >= 0) {
      reranked.push({
        document: bestDocument,
        score: bestScore,
        rank: i + 1,
      });
      selected.add(bestIdx);
    }
  }

  return reranked;
}

/**
 * Main search function
 */
export function searchDocuments(
  query: string,
  documents: Document[],
  strategy: SearchStrategy,
  options: {
    k?: number;
    filters?: Record<string, any>;
    lambda?: number;
    alpha?: number;
  } = {}
): SearchResult[] {
  const k = options.k || 5;

  switch (strategy) {
    case 'topk':
      return topKSearch(query, documents, k);
    case 'mmr':
      return mmrSearch(query, documents, k, options.lambda || 0.5);
    case 'metadata':
      return metadataFilteredSearch(query, documents, options.filters || {}, k);
    case 'hybrid':
      return hybridSearch(query, documents, k, options.alpha || 0.5);
    case 'rerank':
      return rerankSearch(query, documents, k);
    default:
      return topKSearch(query, documents, k);
  }
}

