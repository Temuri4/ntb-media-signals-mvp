import { loadAllItems, loadRubrics } from '@/lib/items';
import { ItemCard } from '@/components/item-card';
import Link from 'next/link';
import { FolderOpen, ExternalLink } from 'lucide-react';

export const dynamic = 'force-dynamic';

// Current issue configuration
const CURRENT_ISSUE = {
  no: 2,
  id: 'vp2-2026-02',
  title: 'Сигналы недели по периодике №2 за 19–26 января 2026',
  dateRange: '19–26 января 2026',
};

export default function HomePage() {
  const allItems = loadAllItems();
  const rubrics = loadRubrics();
  const rubricMap = Object.fromEntries(rubrics.map(r => [r.id, r]));
  
  // Filter: public items from current issue only
  const issueItems = allItems
    .filter(i => (i.visibility ?? 'public') === 'public')
    .filter(i => i.issue_no === CURRENT_ISSUE.no || i.issue_id === CURRENT_ISSUE.id)
    .sort((a, b) => {
      const dateA = a.date_publish || a.created_at;
      const dateB = b.date_publish || b.created_at;
      return dateB.localeCompare(dateA);
    });

  return (
    <div>
      {/* Hero Section */}
      <section className="mb-10">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
          Сигналы недели
        </h1>
        <p className="text-lg text-gray-700 mb-2">
          {CURRENT_ISSUE.title}
        </p>
        <p className="text-gray-500">
          Полный выпуск на сайте →{' '}
          <Link href="/issue/2" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            /issue/2 <ExternalLink className="w-3 h-3" />
          </Link>
        </p>
      </section>

      {/* Rubrics */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FolderOpen className="w-5 h-5" />
          Рубрики
        </h2>
        <div className="flex flex-wrap gap-2">
          {rubrics.map(rubric => (
            <Link
              key={rubric.id}
              href={`/rubric/${rubric.slug}`}
              className="px-3 py-2 bg-white border rounded-lg text-gray-700 hover:bg-blue-50 hover:border-blue-300 transition-colors"
            >
              {rubric.title}
            </Link>
          ))}
        </div>
      </section>

      {/* Signals of the Week */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-6">
          Сигналы этой недели
        </h2>
        <div className="space-y-4">
          {issueItems.length > 0 ? (
            issueItems.map(item => (
              <ItemCard key={item.id} item={item} rubric={rubricMap[item.rubric]} />
            ))
          ) : (
            <p className="text-gray-500 py-8 text-center">
              Сигналы для выпуска №{CURRENT_ISSUE.no} пока не добавлены
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
