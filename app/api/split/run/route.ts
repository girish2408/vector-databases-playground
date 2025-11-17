import { NextRequest, NextResponse } from 'next/server';
import { splitText, SplitterConfig } from '@/app/lib/splitters';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, type, chunkSize, chunkOverlap } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    if (!type || !chunkSize || chunkOverlap === undefined) {
      return NextResponse.json(
        { error: 'Type, chunkSize, and chunkOverlap are required' },
        { status: 400 }
      );
    }

    const config: SplitterConfig = {
      type: type as any,
      chunkSize: parseInt(chunkSize),
      chunkOverlap: parseInt(chunkOverlap),
    };

    const chunks = splitText(text, config);

    return NextResponse.json({
      success: true,
      chunks,
      totalChunks: chunks.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to split text' },
      { status: 500 }
    );
  }
}

