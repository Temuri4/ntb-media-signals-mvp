import { isAdminAuthenticated } from '@/lib/admin-auth';
import { redirect } from 'next/navigation';
import { getCandidates } from '@/lib/items';
import Link from 'next/link';
import { ArrowLeft, Clock, AlertTriangle, CheckCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

const CANDIDATE_SLA_DAYS = 7;
const CANDIDATE_WIP_LIMIT = 15;

function getDaysSinceCreation(createdAt: string): number {
  const created = new Date(createdAt);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - created.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export default async function CandidatesPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect('/admin');

  const candidates = getCandidates();
  const wipCount = candidates.length;
  const isOverWipLimit = wipCount > CANDIDATE_WIP_LIMIT;

  return (
    <div>
      <Link href="/admin" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Clock className="w-6 h-6 text-yellow-600" />
          Кандидаты
        </h1>
        <div className="flex items-center gap-4 mt-2">
          <span className={`text-sm ${isOverWipLimit ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
            WIP: {wipCount}/{CANDIDATE_WIP_LIMIT}
            {isOverWipLimit && ' — превышен лимит!'}
          </span>
          <span className="text-sm text-gray-500">SLA: {CANDIDATE_SLA_DAYS} дней</span>
        </div>
      </div>

      {candidates.length === 0 ? (
        <p className="text-gray-500">Нет кандидатов</p>
      ) : (
        <div className="space-y-4">
          {candidates.map(item => {
            const age = getDaysSinceCreation(item.created_at);
            const isOverdue = age > CANDIDATE_SLA_DAYS;
            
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
                      {item.id} • Создан: {item.created_at?.split('T')[0]}
                    </p>
                    {item.status_reason && (
                      <p className="text-sm text-gray-600 mt-1">
                        Причина: {item.status_reason}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center gap-1 text-sm ${
                      isOverdue ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {isOverdue ? (
                        <AlertTriangle className="w-4 h-4" />
                      ) : (
                        <CheckCircle className="w-4 h-4" />
                      )}
                      <span>{age} дн.</span>
                    </div>
                    <Link
                      href={`/admin/edit/${item.id}`}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                    >
                      Ред.
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
