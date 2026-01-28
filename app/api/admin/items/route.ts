import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { saveItem, generateId, loadItem } from '@/lib/items';
import { Item } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await request.json();
    const now = new Date().toISOString();
    const datePublish = data.date_publish || now.split('T')[0];
    
    const id = generateId(datePublish);
    
    const item: Item = {
      ...data,
      id,
      created_at: now,
      updated_at: now,
      visibility: data.visibility || 'public',
      review: data.review || { needs_review: false },
    };

    saveItem(item);
    
    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error('Error creating item:', error);
    return NextResponse.json({ error: 'Ошибка создания' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await request.json();
    const existingItem = loadItem(data.id);
    
    if (!existingItem) {
      return NextResponse.json({ error: 'Карточка не найдена' }, { status: 404 });
    }

    const item: Item = {
      ...existingItem,
      ...data,
      updated_at: new Date().toISOString(),
    };

    saveItem(item);
    
    return NextResponse.json({ success: true, id: item.id });
  } catch (error) {
    console.error('Error updating item:', error);
    return NextResponse.json({ error: 'Ошибка обновления' }, { status: 500 });
  }
}
