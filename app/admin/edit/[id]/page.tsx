import { isAdminAuthenticated } from '@/lib/admin-auth';
import { redirect, notFound } from 'next/navigation';
import { loadItem, loadRubrics, loadTags, loadAllItems } from '@/lib/items';
import Link from 'next/link';
import { ArrowLeft, Edit } from 'lucide-react';
import { ItemEditor } from '../../item-editor';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const items = loadAllItems();
  return items.map(item => ({ id: item.id }));
}

export default async function EditItemPage({ params }: { params: Promise<{ id: string }> }) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect('/admin');

  const { id } = await params;
  const item = loadItem(id);
  
  if (!item) {
    notFound();
  }

  const rubrics = loadRubrics();
  const tags = loadTags();

  return (
    <div>
      <Link href="/admin" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-6">
        <Edit className="w-6 h-6 text-blue-600" />
        Редактирование: {item.id}
      </h1>

      <ItemEditor item={item} rubrics={rubrics} tags={tags} />
    </div>
  );
}
