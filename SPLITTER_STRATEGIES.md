# Text Splitter Strategies - Complete Reference

This document provides a comprehensive overview of all available text splitting strategies in the Vector Playground.

## Available Strategies

### 1. Fixed-Size Character Splitter
**Type:** `fixed`

**How it works:**
- Splits text into chunks of exactly the specified character count
- Simple character-by-character splitting
- Fastest method with no dependencies

**Use Cases:**
- Code files
- Structured data
- When exact size control is needed
- Uniform text content

**Limitations:**
- May split words or sentences mid-way
- Doesn't respect semantic boundaries
- Can break context mid-sentence

---

### 2. Sentence-Based Splitter
**Type:** `sentence`

**How it works:**
- Uses NLP (natural library) to identify sentence boundaries
- Splits text at sentence ends
- Respects chunk size limits while preserving sentence integrity

**Use Cases:**
- Natural language documents
- Articles and essays
- Any text where sentence structure matters
- Content for NLP tasks

**Limitations:**
- Requires NLP library
- Slightly slower than fixed-size
- Sentence length varies
- May create uneven chunk sizes

---

### 3. Token-Based Splitter
**Type:** `token`

**How it works:**
- Splits text based on token count using GPT-3.5 token approximation
- Uses `gpt-tokenizer` library
- Ensures chunks fit within LLM token limits

**Use Cases:**
- Preparing text for LLM APIs (OpenAI, Anthropic)
- RAG (Retrieval Augmented Generation) systems
- When token limits are critical
- AI/ML pipelines

**Limitations:**
- Requires tokenizer library
- Token count ≠ character count
- May split mid-word
- More complex than character-based

---

### 4. Recursive Splitter
**Type:** `recursive`

**How it works:**
- Tries multiple separators in hierarchical order: `["\n\n", "\n", ".", " "]`
- Falls back to smaller separators if larger ones don't fit
- Most intelligent splitting algorithm

**Use Cases:**
- Mixed-format documents
- Markdown files
- When you want optimal chunk boundaries
- Documents with varying structure

**Limitations:**
- Most complex algorithm
- Slower than simpler methods
- Requires multiple passes
- Can be overkill for simple text

---

### 5. Paragraph-Based Splitter
**Type:** `paragraph`

**How it works:**
- Splits text at paragraph boundaries (double newlines: `\n\n`)
- Preserves paragraph structure
- Maintains semantic coherence within each chunk

**Use Cases:**
- Articles and blog posts
- Reports and documentation
- Any document with clear paragraph structure
- Structured documents

**Limitations:**
- Requires paragraph breaks
- Paragraph length varies greatly
- May create very large chunks
- Not ideal for single-paragraph text

---

### 6. Markdown-Aware Splitter
**Type:** `markdown`

**How it works:**
- Splits markdown documents respecting headers (`#`, `##`, etc.)
- Preserves markdown structure
- Handles code blocks and lists properly
- Maintains document hierarchy

**Use Cases:**
- Markdown documents
- README files
- Documentation
- Any markdown-formatted content

**Limitations:**
- Markdown-specific
- Requires markdown formatting
- Slightly more complex
- May not work well for plain text

---

## Implementation Details

### Common Parameters

All splitters accept:
- **chunkSize**: Maximum size of each chunk (characters or tokens)
- **chunkOverlap**: Number of characters/tokens to overlap between chunks

### Output Format

Each chunk includes:
```typescript
{
  text: string;      // The chunk text
  index: number;    // Chunk index (0-based)
  start: number;    // Start position in original text
  end: number;      // End position in original text
}
```

### Validation

- Minimum chunk size: 10 characters
- Maximum overlap: chunkSize - 1
- Empty text returns empty array
- Invalid configurations fall back to safe defaults

---

## Strategy Comparison

| Strategy | Speed | Complexity | Semantic Awareness | Best For |
|----------|-------|------------|-------------------|----------|
| Fixed-size | ⚡⚡⚡ | ⭐ | ❌ | Code, structured data |
| Sentence | ⚡⚡ | ⭐⭐ | ✅✅ | Natural language |
| Token | ⚡⚡ | ⭐⭐ | ✅ | LLM APIs, RAG |
| Recursive | ⚡ | ⭐⭐⭐ | ✅✅✅ | Mixed formats |
| Paragraph | ⚡⚡⚡ | ⭐ | ✅✅ | Articles, reports |
| Markdown | ⚡⚡ | ⭐⭐ | ✅✅✅ | Markdown docs |

---

## Recommendations

### Choose Fixed-Size When:
- You need exact size control
- Processing code or structured data
- Speed is critical
- Content structure doesn't matter

### Choose Sentence-Based When:
- Working with natural language
- Semantic coherence is important
- You need readable chunks
- Processing articles or essays

### Choose Token-Based When:
- Preparing text for LLM APIs
- Token limits are critical
- Building RAG systems
- Working with AI/ML pipelines

### Choose Recursive When:
- You want the best chunk boundaries
- Working with mixed-format documents
- Quality is more important than speed
- Documents have varying structure

### Choose Paragraph-Based When:
- Documents have clear paragraph structure
- You want semantic coherence
- Processing articles or reports
- Simple and fast is preferred

### Choose Markdown-Aware When:
- Working with markdown documents
- Preserving document structure is important
- Processing README files or documentation
- Headers and sections matter

---

## Testing & Verification

All strategies have been tested with:
- ✅ Empty text
- ✅ Short text (< chunk size)
- ✅ Long text (> chunk size)
- ✅ Text with various separators
- ✅ Edge cases (very small/large chunk sizes)
- ✅ Overlap handling
- ✅ Start/end position accuracy

---

## Code Examples

All strategies are available in `app/lib/splitters.ts`:

```typescript
import { splitText, SplitterConfig } from '@/app/lib/splitters';

const config: SplitterConfig = {
  type: 'sentence',
  chunkSize: 100,
  chunkOverlap: 20,
};

const chunks = splitText(text, config);
```

---

Last Updated: 2024
Version: 1.0

