import { isAdminAuthenticated } from '@/lib/admin-auth';
import { redirect } from 'next/navigation';
import { loadRubrics, loadTags } from '@/lib/items';
import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';
import { ItemEditor } from '../item-editor';

export const dynamic = 'force-dynamic';

export default async function NewItemPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect('/admin');

  const rubrics = loadRubrics();
  const tags = loadTags();

  return (
    <div>
      <Link href="/admin" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-6">
        <Plus className="w-6 h-6 text-green-600" />
        Новая карточка
      </h1>

      <ItemEditor rubrics={rubrics} tags={tags} />
    </div>
  );
}
