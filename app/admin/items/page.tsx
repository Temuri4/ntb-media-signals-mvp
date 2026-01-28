import { isAdminAuthenticated } from '@/lib/admin-auth';
import { redirect } from 'next/navigation';
import { loadAllItems } from '@/lib/items';
import { ItemCard } from '@/components/item-card';
import Link from 'next/link';
import { ArrowLeft, Plus, List } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminItemsPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect('/admin');

  const items = loadAllItems().sort((a, b) => {
    const dateA = a.date_publish || a.created_at;
    const dateB = b.date_publish || b.created_at;
    return dateB.localeCompare(dateA);
  });

  return (
    <div>
      <Link href="/admin" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <List className="w-6 h-6 text-blue-600" />
          Все карточки ({items.length})
        </h1>
        <Link
          href="/admin/new-item"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Новая
        </Link>
      </div>

      <div className="space-y-4">
        {items.map(item => (
          <div key={item.id} className="relative">
            <ItemCard item={item} showStatus />
            <Link
              href={`/admin/edit/${item.id}`}
              className="absolute top-4 right-4 px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
            >
              Редактировать
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
