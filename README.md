# Vector Playground

A comprehensive Next.js application for exploring text splitters, vector search strategies, embedding model comparisons, and vector database comparisons. Built with Next.js 14 (App Router), TypeScript, and TailwindCSS.

## 🎯 Features

### 1. Splitters Playground
Interactive playground for testing different text splitting strategies:
- **Fixed-size Character Splitter**: Splits text into fixed-size chunks by character count
- **Sentence-based Splitter**: Splits text at sentence boundaries using natural language processing
- **Token-based Splitter**: Splits text based on token count (GPT-3.5 token approximation)
- **Recursive Splitter**: Tries separators in order: `["\n\n", "\n", ".", " "]`

**Features:**
- Live preview of chunks as numbered cards
- Adjustable chunk size and overlap sliders
- Code examples for each splitter type
- Real-time chunk visualization

### 2. Search Strategies Playground
Test different vector search strategies:
- **Top-K Vector Search**: Returns the top K most similar documents based on cosine similarity
- **MMR (Maximal Marginal Relevance)**: Balances relevance and diversity to avoid redundant results
- **Metadata-Filtered Search**: Filters documents by metadata before performing similarity search
- **Hybrid Search**: Combines BM25 keyword search with vector similarity for better results
- **Reranking Search**: Uses initial relevance score then reranks with diversity considerations

**Features:**
- Interactive query input
- Top 5 results display with similarity scores
- Metadata visualization
- Strategy-specific code examples

### 3. Embedding Models Comparison
Compare embedding models from OpenAI and Google (Gemini):
- Live API integration with fallback to static config
- Cost calculator for different token volumes
- Optimization modes: Cost vs Quality
- Comprehensive comparison table with dimensions, max input, and pricing

**Supported Models:**
- OpenAI: `text-embedding-ada-002`, `text-embedding-3-small`, `text-embedding-3-large`
- Google: `text-embedding-004`, `embedding-001`

### 4. Vector Databases Comparison
Compare popular vector databases:
- **Pinecone**: Managed SaaS, high scalability
- **Weaviate**: Self-hosted/Cloud, GraphQL API
- **Qdrant**: Self-hosted/Cloud, Rust-based, very fast
- **Milvus**: Self-hosted/Cloud, designed for massive scale
- **pgvector**: PostgreSQL extension
- **Elasticsearch/OpenSearch**: Mature search platform
- **Chroma**: Lightweight, Python-first

**Features:**
- Filterable comparison table
- On-premise filter
- Cost-based sorting
- Hybrid search support filter
- Recommended badges

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd vector-playground
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your API keys:
```
OPENAI_API_KEY="your-openai-api-key"
GOOGLE_API_KEY="your-google-api-key"
```

**Note:** API keys are optional. The app will use fallback data if APIs are unavailable.

4. Run the development server:
```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
vector-playground/
├── app/
│   ├── api/
│   │   ├── split/
│   │   │   └── run/route.ts          # Text splitting API
│   │   ├── search/
│   │   │   └── run/route.ts          # Search strategies API
│   │   ├── embeddings/
│   │   │   └── compare/route.ts      # Embedding models API
│   │   └── vectordb/
│   │       └── list/route.ts         # Vector DB list API
│   ├── components/
│   │   ├── SplitterPlayground.tsx     # Splitters UI component
│   │   ├── SearchPlayground.tsx      # Search strategies UI
│   │   ├── EmbeddingComparison.tsx   # Embedding models UI
│   │   ├── VectorDBComparison.tsx    # Vector DB comparison UI
│   │   ├── CodeBlock.tsx             # Code display component
│   │   └── Slider.tsx                # Slider input component
│   ├── lib/
│   │   ├── splitters.ts              # Splitter implementations
│   │   ├── searches.ts               # Search strategy implementations
│   │   ├── vectordb.json             # Vector DB data (editable)
│   │   └── embeddings.json            # Embedding models fallback
│   ├── page.tsx                      # Main page with navigation
│   ├── layout.tsx                    # Root layout
│   └── globals.css                   # Global styles
├── public/                           # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## 🔧 How It Works

### Splitters

Text splitters break documents into smaller chunks for processing. Each strategy has different strengths:

1. **Fixed-size**: Simple and fast, but may split mid-sentence
2. **Sentence-based**: Preserves sentence boundaries, better for semantic understanding
3. **Token-based**: Respects token limits for LLM processing
4. **Recursive**: Tries multiple separators hierarchically for optimal chunking

**Implementation:**
- Uses `natural` library for sentence tokenization
- Uses `gpt-3.5-tokens` for token counting approximation
- Handles overlap to maintain context between chunks

### Search Strategies

Different search strategies optimize for different goals:

1. **Top-K**: Pure similarity-based ranking
2. **MMR**: Balances relevance (λ) with diversity (1-λ)
3. **Metadata Filter**: Pre-filters by metadata, then ranks
4. **Hybrid**: Combines BM25 (keyword) and vector (semantic) scores
5. **Rerank**: Initial ranking + diversity penalty for reranking

**Implementation:**
- Cosine similarity for vector comparison
- `wink-bm25-text-search` for BM25 scoring
- Simulated embeddings using hash-based vectors
- MMR formula: `λ * relevance - (1-λ) * max_similarity_to_selected`

### Embedding Models

The app fetches live data from:
- OpenAI API: `https://api.openai.com/v1/models`
- Google Gemini API: `https://generativelanguage.googleapis.com/v1beta/models`

If APIs fail, falls back to `lib/embeddings.json`.

**Comparison Factors:**
- Dimensions: Higher = more expressive but more storage/compute
- Max Input: Maximum tokens per request
- Cost: Price per 1M tokens
- Provider: OpenAI vs Google

### Vector Databases

Data is stored in `lib/vectordb.json` (editable). Each entry includes:
- Deployment type (Managed SaaS, Self-hosted, etc.)
- Cost model
- Scalability metrics
- Feature list
- Best use cases
- Notes

**Filtering Options:**
- On-premise only
- Lowest cost
- Supports hybrid search

## 🚢 Deployment

### Deploy to Railway (Recommended)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. **Deploy on Railway**
   - Go to https://railway.app
   - Sign in with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Railway will auto-detect Next.js and deploy

3. **Add Environment Variables (Optional)**
   - Go to project settings → Variables
   - Add `OPENAI_API_KEY` and `GOOGLE_API_KEY` if you have them
   - The app works without these (uses fallback data)

4. **Get Your Domain**
   - Railway provides a `.railway.app` domain automatically
   - You can add a custom domain in settings

**See `RAILWAY_DEPLOYMENT.md` for detailed instructions.**

### Deploy to Vercel

1. Push your code to GitHub
2. Import the repository in Vercel
3. Add environment variables:
   - `OPENAI_API_KEY`
   - `GOOGLE_API_KEY`
4. Deploy!

The app will work without API keys (using fallback data), but live embedding model data requires API keys.

### Environment Variables

- `OPENAI_API_KEY`: Optional, for live OpenAI embedding model data
- `GOOGLE_API_KEY`: Optional, for live Google Gemini embedding model data

## 🛠️ Technologies Used

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **TailwindCSS**: Utility-first CSS framework
- **natural**: Natural language processing (sentence tokenization)
- **gpt-3.5-tokens**: Token counting approximation
- **wink-bm25-text-search**: BM25 search algorithm

## 📝 API Endpoints

### POST `/api/split/run`
Split text using specified strategy.

**Request:**
```json
{
  "text": "Your document text...",
  "type": "fixed" | "sentence" | "token" | "recursive",
  "chunkSize": 100,
  "chunkOverlap": 20
}
```

**Response:**
```json
{
  "success": true,
  "chunks": [
    {
      "text": "chunk text...",
      "index": 0,
      "start": 0,
      "end": 100
    }
  ],
  "totalChunks": 5
}
```

### POST `/api/search/run`
Perform vector search with specified strategy.

**Request:**
```json
{
  "query": "machine learning",
  "strategy": "topk" | "mmr" | "metadata" | "hybrid" | "rerank",
  "k": 5,
  "filters": {},
  "lambda": 0.5,
  "alpha": 0.5
}
```

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "document": {
        "id": "1",
        "text": "...",
        "metadata": {}
      },
      "score": 0.95,
      "rank": 1
    }
  ]
}
```

### GET `/api/embeddings/compare`
Get embedding models comparison.

**Response:**
```json
{
  "success": true,
  "models": [
    {
      "name": "text-embedding-ada-002",
      "provider": "OpenAI",
      "dims": 1536,
      "max_input": 8191,
      "cost_per_1m_tokens": 0.1,
      "notes": "..."
    }
  ],
  "source": "api" | "fallback"
}
```

### GET `/api/vectordb/list`
Get vector database comparison.

**Response:**
```json
{
  "success": true,
  "databases": [
    {
      "name": "Pinecone",
      "type": "Managed SaaS",
      "onprem": false,
      "cost_model": "Pay-as-you-go",
      "scalability": "High (billions)",
      "features": ["Hybrid search", "..."],
      "best_for": ["Enterprise search", "..."],
      "notes": "...",
      "pricing_tier": "$$$"
    }
  ]
}
```

## 🎨 UI/UX Features

- **Responsive Design**: Works on mobile, tablet, and desktop
- **Dark Mode**: Automatic dark mode support
- **Interactive Components**: Sliders, dropdowns, real-time updates
- **Code Examples**: Copy-paste ready code snippets
- **Visual Feedback**: Loading states, error handling, success indicators

## 📚 Learning Resources

### Splitters
- Understand when to use each splitter type
- Learn about chunk overlap and its importance
- See how different strategies affect chunk boundaries

### Search Strategies
- Compare pure similarity vs diversity-focused search
- Understand hybrid search benefits
- Learn about metadata filtering

### Embeddings
- Compare cost vs quality trade-offs
- Understand dimension impact
- Learn about provider differences

### Vector Databases
- Compare deployment models
- Understand scalability differences
- Learn feature trade-offs

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- Additional splitter strategies
- More search algorithms
- Additional embedding providers
- More vector database entries
- Performance optimizations
- UI/UX enhancements

## 📄 License

MIT License - feel free to use this project for learning and development.

## 🙏 Acknowledgments

- OpenAI for embedding models
- Google for Gemini embeddings
- The open-source community for excellent libraries

---

Built with ❤️ using Next.js, TypeScript, and TailwindCSS.

