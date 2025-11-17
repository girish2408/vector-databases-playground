import { NextResponse } from 'next/server';
import vectordbData from '@/app/lib/vectordb.json';

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      databases: vectordbData,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch vector databases' },
      { status: 500 }
    );
  }
}

