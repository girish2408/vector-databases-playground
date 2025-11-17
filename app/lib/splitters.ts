import { SentenceTokenizer } from 'natural';
import { encode } from 'gpt-tokenizer';

export type SplitterType = 'fixed' | 'sentence' | 'token' | 'recursive' | 'paragraph' | 'markdown';

export interface SplitterConfig {
  type: SplitterType;
  chunkSize: number;
  chunkOverlap: number;
}

export interface Chunk {
  text: string;
  index: number;
  start: number;
  end: number;
}

/**
 * Fixed-size character splitter
 * Splits text into chunks of exactly the specified character count
 */
export function fixedSizeSplitter(text: string, chunkSize: number, chunkOverlap: number): Chunk[] {
  if (!text || text.length === 0) return [];
  
  const chunks: Chunk[] = [];
  let start = 0;
  let index = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    const chunkText = text.slice(start, end);
    
    chunks.push({
      text: chunkText,
      index: index++,
      start,
      end,
    });

    if (end >= text.length) break;
    start = Math.max(end - chunkOverlap, start + 1); // Ensure progress
  }

  return chunks;
}

/**
 * Sentence-based splitter
 * Uses NLP to identify sentence boundaries and splits at sentence ends
 */
export function sentenceSplitter(text: string, chunkSize: number, chunkOverlap: number): Chunk[] {
  if (!text || text.length === 0) return [];
  
  const tokenizer = new SentenceTokenizer();
  const sentences = tokenizer.tokenize(text);
  if (!sentences || sentences.length === 0) {
    // Fallback to fixed-size if tokenization fails
    return fixedSizeSplitter(text, chunkSize, chunkOverlap);
  }

  const chunks: Chunk[] = [];
  let currentChunk: string[] = [];
  let currentSize = 0;
  let textPosition = 0;
  let index = 0;

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    const sentenceSize = sentence.length;
    const spaceSize = currentChunk.length > 0 ? 1 : 0; // Space between sentences

    if (currentSize + sentenceSize + spaceSize > chunkSize && currentChunk.length > 0) {
      // Save current chunk
      const chunkText = currentChunk.join(' ');
      const chunkStart = text.indexOf(chunkText, textPosition - currentSize);
      const chunkEnd = chunkStart + chunkText.length;
      
      chunks.push({
        text: chunkText,
        index: index++,
        start: chunkStart >= 0 ? chunkStart : textPosition - currentSize,
        end: chunkEnd,
      });

      // Start new chunk with overlap
      const overlapTarget = Math.floor((chunkOverlap / chunkSize) * currentSize);
      let overlapSize = 0;
      let overlapCount = 0;
      
      for (let j = currentChunk.length - 1; j >= 0 && overlapSize < overlapTarget; j--) {
        overlapSize += currentChunk[j].length + (j < currentChunk.length - 1 ? 1 : 0);
        overlapCount++;
      }
      
      currentChunk = currentChunk.slice(-overlapCount);
      currentSize = overlapSize;
      textPosition = chunkEnd;
    }

    currentChunk.push(sentence);
    currentSize += sentenceSize + spaceSize;
    textPosition += sentenceSize + spaceSize;
  }

  // Add remaining chunk
  if (currentChunk.length > 0) {
    const chunkText = currentChunk.join(' ');
    const chunkStart = text.indexOf(chunkText, Math.max(0, textPosition - currentSize));
    
    chunks.push({
      text: chunkText,
      index: index++,
      start: chunkStart >= 0 ? chunkStart : text.length - chunkText.length,
      end: text.length,
    });
  }

  return chunks;
}

/**
 * Token-based splitter
 * Splits text based on token count using GPT-3.5 token approximation
 */
export function tokenSplitter(text: string, chunkSize: number, chunkOverlap: number): Chunk[] {
  if (!text || text.length === 0) return [];
  
  const words = text.split(/(\s+)/).filter(w => w.length > 0);
  const chunks: Chunk[] = [];
  let currentChunk: string[] = [];
  let currentTokens = 0;
  let textPosition = 0;
  let index = 0;

  for (const word of words) {
    const wordTokens = encode(word).length;
    
    if (currentTokens + wordTokens > chunkSize && currentChunk.length > 0) {
      // Save current chunk
      const chunkText = currentChunk.join('');
      const chunkStart = text.indexOf(chunkText, Math.max(0, textPosition - chunkText.length));
      const chunkEnd = chunkStart + chunkText.length;
      
      chunks.push({
        text: chunkText,
        index: index++,
        start: chunkStart >= 0 ? chunkStart : textPosition - chunkText.length,
        end: chunkEnd,
      });

      // Start new chunk with overlap
      const overlapTarget = Math.floor((chunkOverlap / chunkSize) * currentTokens);
      let overlapTokens = 0;
      let overlapCount = 0;
      
      for (let i = currentChunk.length - 1; i >= 0 && overlapTokens < overlapTarget; i--) {
        overlapTokens += encode(currentChunk[i]).length;
        overlapCount++;
      }
      
      currentChunk = currentChunk.slice(-overlapCount);
      currentTokens = overlapTokens;
      textPosition = chunkEnd;
    }

    currentChunk.push(word);
    currentTokens += wordTokens;
    textPosition += word.length;
  }

  // Add remaining chunk
  if (currentChunk.length > 0) {
    const chunkText = currentChunk.join('');
    const chunkStart = text.indexOf(chunkText, Math.max(0, textPosition - chunkText.length));
    
    chunks.push({
      text: chunkText,
      index: index++,
      start: chunkStart >= 0 ? chunkStart : text.length - chunkText.length,
      end: text.length,
    });
  }

  return chunks;
}

/**
 * Recursive splitter
 * Tries separators in hierarchical order: ["\n\n", "\n", ".", " "]
 */
export function recursiveSplitter(text: string, chunkSize: number, chunkOverlap: number): Chunk[] {
  if (!text || text.length === 0) return [];
  
  const separators = ['\n\n', '\n', '. ', ' '];
  
  function splitRecursive(text: string, separators: string[]): string[] {
    if (separators.length === 0 || text.length <= chunkSize) {
      return [text];
    }

    const separator = separators[0];
    const parts = text.split(separator);
    
    // If separator didn't split the text, try next separator
    if (parts.length === 1 && separators.length > 1) {
      return splitRecursive(text, separators.slice(1));
    }

    // Rejoin parts that are too small, split parts that are too large
    const result: string[] = [];
    let currentPart = '';
    
    for (const part of parts) {
      const testPart = currentPart ? currentPart + separator + part : part;
      
      if (testPart.length <= chunkSize) {
        currentPart = testPart;
      } else {
        if (currentPart) {
          result.push(currentPart);
          currentPart = '';
        }
        
        if (part.length > chunkSize && separators.length > 1) {
          // Recursively split large parts
          result.push(...splitRecursive(part, separators.slice(1)));
        } else {
          result.push(part);
        }
      }
    }
    
    if (currentPart) {
      result.push(currentPart);
    }
    
    return result;
  }

  const parts = splitRecursive(text, separators);
  const chunks: Chunk[] = [];
  let currentChunk: string[] = [];
  let currentSize = 0;
  let textPosition = 0;
  let index = 0;

  for (const part of parts) {
    const partSize = part.length;
    const separatorSize = currentChunk.length > 0 ? 2 : 0; // "\n\n" size

    if (currentSize + partSize + separatorSize > chunkSize && currentChunk.length > 0) {
      // Save current chunk
      const chunkText = currentChunk.join('\n\n');
      const chunkStart = text.indexOf(chunkText, Math.max(0, textPosition - currentSize));
      const chunkEnd = chunkStart + chunkText.length;
      
      chunks.push({
        text: chunkText,
        index: index++,
        start: chunkStart >= 0 ? chunkStart : textPosition - currentSize,
        end: chunkEnd,
      });

      // Start new chunk with overlap
      const overlapTarget = Math.floor((chunkOverlap / chunkSize) * currentSize);
      let overlapSize = 0;
      let overlapCount = 0;
      
      for (let i = currentChunk.length - 1; i >= 0 && overlapSize < overlapTarget; i--) {
        overlapSize += currentChunk[i].length + (i < currentChunk.length - 1 ? 2 : 0);
        overlapCount++;
      }
      
      currentChunk = currentChunk.slice(-overlapCount);
      currentSize = overlapSize;
      textPosition = chunkEnd;
    }

    currentChunk.push(part);
    currentSize += partSize + separatorSize;
    textPosition += partSize + separatorSize;
  }

  // Add remaining chunk
  if (currentChunk.length > 0) {
    const chunkText = currentChunk.join('\n\n');
    const chunkStart = text.indexOf(chunkText, Math.max(0, textPosition - currentSize));
    
    chunks.push({
      text: chunkText,
      index: index++,
      start: chunkStart >= 0 ? chunkStart : text.length - chunkText.length,
      end: text.length,
    });
  }

  return chunks;
}

/**
 * Paragraph-based splitter
 * Splits text at paragraph boundaries (double newlines)
 */
export function paragraphSplitter(text: string, chunkSize: number, chunkOverlap: number): Chunk[] {
  if (!text || text.length === 0) return [];
  
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  if (paragraphs.length === 0) {
    return fixedSizeSplitter(text, chunkSize, chunkOverlap);
  }

  const chunks: Chunk[] = [];
  let currentChunk: string[] = [];
  let currentSize = 0;
  let textPosition = 0;
  let index = 0;

  for (const paragraph of paragraphs) {
    const paraSize = paragraph.length;
    const separatorSize = currentChunk.length > 0 ? 2 : 0; // "\n\n"

    if (currentSize + paraSize + separatorSize > chunkSize && currentChunk.length > 0) {
      // Save current chunk
      const chunkText = currentChunk.join('\n\n');
      const chunkStart = text.indexOf(chunkText, Math.max(0, textPosition - currentSize));
      const chunkEnd = chunkStart + chunkText.length;
      
      chunks.push({
        text: chunkText,
        index: index++,
        start: chunkStart >= 0 ? chunkStart : textPosition - currentSize,
        end: chunkEnd,
      });

      // Start new chunk with overlap
      const overlapTarget = Math.floor((chunkOverlap / chunkSize) * currentSize);
      let overlapSize = 0;
      let overlapCount = 0;
      
      for (let i = currentChunk.length - 1; i >= 0 && overlapSize < overlapTarget; i--) {
        overlapSize += currentChunk[i].length + (i < currentChunk.length - 1 ? 2 : 0);
        overlapCount++;
      }
      
      currentChunk = currentChunk.slice(-overlapCount);
      currentSize = overlapSize;
      textPosition = chunkEnd;
    }

    currentChunk.push(paragraph.trim());
    currentSize += paraSize + separatorSize;
    textPosition += paraSize + separatorSize;
  }

  // Add remaining chunk
  if (currentChunk.length > 0) {
    const chunkText = currentChunk.join('\n\n');
    const chunkStart = text.indexOf(chunkText, Math.max(0, textPosition - currentSize));
    
    chunks.push({
      text: chunkText,
      index: index++,
      start: chunkStart >= 0 ? chunkStart : text.length - chunkText.length,
      end: text.length,
    });
  }

  return chunks;
}

/**
 * Markdown-aware splitter
 * Splits markdown documents respecting headers, code blocks, and lists
 */
export function markdownSplitter(text: string, chunkSize: number, chunkOverlap: number): Chunk[] {
  if (!text || text.length === 0) return [];
  
  // Split by markdown headers (##, ###, etc.)
  const headerPattern = /(^#{1,6}\s+.+$)/gm;
  const parts: string[] = [];
  let lastIndex = 0;
  let match;

  while ((match = headerPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index).trim());
    }
    parts.push(match[0]);
    lastIndex = match.index + match[0].length;
  }
  
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex).trim());
  }

  // Filter empty parts
  const validParts = parts.filter(p => p.length > 0);
  if (validParts.length === 0) {
    return paragraphSplitter(text, chunkSize, chunkOverlap);
  }

  const chunks: Chunk[] = [];
  let currentChunk: string[] = [];
  let currentSize = 0;
  let textPosition = 0;
  let index = 0;

  for (const part of validParts) {
    const partSize = part.length;
    const separatorSize = currentChunk.length > 0 ? 2 : 0;

    if (currentSize + partSize + separatorSize > chunkSize && currentChunk.length > 0) {
      const chunkText = currentChunk.join('\n\n');
      const chunkStart = text.indexOf(chunkText, Math.max(0, textPosition - currentSize));
      const chunkEnd = chunkStart + chunkText.length;
      
      chunks.push({
        text: chunkText,
        index: index++,
        start: chunkStart >= 0 ? chunkStart : textPosition - currentSize,
        end: chunkEnd,
      });

      // Overlap handling
      const overlapTarget = Math.floor((chunkOverlap / chunkSize) * currentSize);
      let overlapSize = 0;
      let overlapCount = 0;
      
      for (let i = currentChunk.length - 1; i >= 0 && overlapSize < overlapTarget; i--) {
        overlapSize += currentChunk[i].length + (i < currentChunk.length - 1 ? 2 : 0);
        overlapCount++;
      }
      
      currentChunk = currentChunk.slice(-overlapCount);
      currentSize = overlapSize;
      textPosition = chunkEnd;
    }

    currentChunk.push(part);
    currentSize += partSize + separatorSize;
    textPosition += partSize + separatorSize;
  }

  // Add remaining chunk
  if (currentChunk.length > 0) {
    const chunkText = currentChunk.join('\n\n');
    const chunkStart = text.indexOf(chunkText, Math.max(0, textPosition - currentSize));
    
    chunks.push({
      text: chunkText,
      index: index++,
      start: chunkStart >= 0 ? chunkStart : text.length - chunkText.length,
      end: text.length,
    });
  }

  return chunks;
}

/**
 * Main splitter function
 */
export function splitText(text: string, config: SplitterConfig): Chunk[] {
  if (!text || text.length === 0) return [];
  
  // Validate chunk size
  const validChunkSize = Math.max(10, config.chunkSize);
  const validOverlap = Math.max(0, Math.min(config.chunkOverlap, validChunkSize - 1));

  switch (config.type) {
    case 'fixed':
      return fixedSizeSplitter(text, validChunkSize, validOverlap);
    case 'sentence':
      return sentenceSplitter(text, validChunkSize, validOverlap);
    case 'token':
      return tokenSplitter(text, validChunkSize, validOverlap);
    case 'recursive':
      return recursiveSplitter(text, validChunkSize, validOverlap);
    case 'paragraph':
      return paragraphSplitter(text, validChunkSize, validOverlap);
    case 'markdown':
      return markdownSplitter(text, validChunkSize, validOverlap);
    default:
      return fixedSizeSplitter(text, validChunkSize, validOverlap);
  }
}
