import { NextRequest, NextResponse } from 'next/server';
import { searchItems } from '@/lib/items';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') ?? '';
  
  if (!query.trim()) {
    return NextResponse.json({ items: [] });
  }
  
  const items = searchItems(query);
  return NextResponse.json({ items });
}
