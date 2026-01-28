import { isAdminAuthenticated } from '@/lib/admin-auth';
import { redirect } from 'next/navigation';
import { getItemsNeedingReview } from '@/lib/items';
import Link from 'next/link';
import { ArrowLeft, AlertCircle, Calendar } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ReviewPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect('/admin');

  const items = getItemsNeedingReview();
  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <Link href="/admin" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <AlertCircle className="w-6 h-6 text-red-600" />
          На проверку ({items.length})
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Карточки с needs_review=true или review_due ≤ сегодня
        </p>
      </div>

      {items.length === 0 ? (
        <p className="text-gray-500">Нет карточек для проверки</p>
      ) : (
        <div className="space-y-4">
          {items.map(item => {
            const isDue = item.review?.review_due && item.review.review_due <= today;
            
            return (
              <div key={item.id} className="bg-white rounded-lg border p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <Link 
                      href={`/item/${item.id}`}
                      className="font-medium text-gray-900 hover:text-blue-600"
                    >
                      {item.title}
                    </Link>
                    <p className="text-sm text-gray-500 mt-1">
                      {item.id} • {item.status}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      {item.review?.needs_review && (
                        <span className="text-orange-600">needs_review: true</span>
                      )}
                      {item.review?.review_due && (
                        <span className={`flex items-center gap-1 ${
                          isDue ? 'text-red-600' : 'text-gray-500'
                        }`}>
                          <Calendar className="w-4 h-4" />
                          review_due: {item.review.review_due}
                          {isDue && ' (просрочено)'}
                        </span>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/admin/edit/${item.id}`}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                  >
                    Ред.
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
