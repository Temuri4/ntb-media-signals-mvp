import { isAdminAuthenticated } from '@/lib/admin-auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { loadAllItems, getCandidates, getItemsNeedingReview } from '@/lib/items';
import { Settings, Plus, FileText, Clock, AlertCircle, List } from 'lucide-react';
import { AdminLoginForm } from './login-form';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const isAuth = await isAdminAuthenticated();
  
  if (!isAuth) {
    return <AdminLoginForm />;
  }

  const allItems = loadAllItems();
  const candidates = getCandidates();
  const needsReview = getItemsNeedingReview();

  const stats = {
    total: allItems.length,
    archive: allItems.filter(i => i.status === 'ARCHIVE').length,
    candidates: candidates.length,
    needsReview: needsReview.length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-600" />
          Администрирование
        </h1>
        <Link
          href="/admin/new-item"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Новая карточка
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          <div className="text-sm text-gray-500">Всего</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-green-600">{stats.archive}</div>
          <div className="text-sm text-gray-500">В архиве</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-yellow-600">{stats.candidates}</div>
          <div className="text-sm text-gray-500">Кандидаты</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-red-600">{stats.needsReview}</div>
          <div className="text-sm text-gray-500">На проверку</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Link
          href="/admin/candidates"
          className="bg-white rounded-lg border p-6 hover:shadow-md transition-shadow flex items-start gap-4"
        >
          <Clock className="w-8 h-8 text-yellow-500" />
          <div>
            <h2 className="font-semibold text-gray-900">Кандидаты</h2>
            <p className="text-sm text-gray-500">Список кандидатов, возраст и SLA</p>
          </div>
        </Link>

        <Link
          href="/admin/review"
          className="bg-white rounded-lg border p-6 hover:shadow-md transition-shadow flex items-start gap-4"
        >
          <AlertCircle className="w-8 h-8 text-red-500" />
          <div>
            <h2 className="font-semibold text-gray-900">На проверку</h2>
            <p className="text-sm text-gray-500">Карточки, требующие проверки</p>
          </div>
        </Link>

        <Link
          href="/admin/items"
          className="bg-white rounded-lg border p-6 hover:shadow-md transition-shadow flex items-start gap-4"
        >
          <List className="w-8 h-8 text-blue-500" />
          <div>
            <h2 className="font-semibold text-gray-900">Все карточки</h2>
            <p className="text-sm text-gray-500">Полный список всех карточек</p>
          </div>
        </Link>

        <Link
          href="/admin/new-item"
          className="bg-white rounded-lg border p-6 hover:shadow-md transition-shadow flex items-start gap-4"
        >
          <Plus className="w-8 h-8 text-green-500" />
          <div>
            <h2 className="font-semibold text-gray-900">Создать</h2>
            <p className="text-sm text-gray-500">Добавить новую карточку</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
