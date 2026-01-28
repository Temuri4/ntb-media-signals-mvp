import { loadAllItems, loadRubrics } from '@/lib/items';
import { ItemCard } from '@/components/item-card';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

export const dynamic = 'force-dynamic';

// Issue metadata (can be moved to a separate config file later)
const ISSUES: Record<number, { title: string; dateRange: string; id: string }> = {
  2: {
    title: 'Сигналы недели по периодике №2 за 19–26 января 2026',
    dateRange: '19–26 января 2026',
    id: 'vp2-2026-02',
  },
};

export async function generateStaticParams() {
  return Object.keys(ISSUES).map(no => ({ no }));
}

export default async function IssuePage({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const issueNo = parseInt(no, 10);
  const issue = ISSUES[issueNo];
  
  const allItems = loadAllItems();
  const rubrics = loadRubrics();
  const rubricMap = Object.fromEntries(rubrics.map(r => [r.id, r]));
  
  // Filter: public items from this issue
  const issueItems = allItems
    .filter(i => (i.visibility ?? 'public') === 'public')
    .filter(i => i.issue_no === issueNo || i.issue_id === issue?.id)
    .sort((a, b) => {
      const dateA = a.date_publish || a.created_at;
      const dateB = b.date_publish || b.created_at;
      return dateB.localeCompare(dateA);
    });

  if (!issue) {
    return (
      <div>
        <Link href="/" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Назад
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Выпуск №{no} не найден</h1>
        <p className="text-gray-500">Такого выпуска не существует.</p>
      </div>
    );
  }

  return (
    <div>
      <Link href="/" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <FileText className="w-7 h-7 text-blue-600" />
          Выпуск №{issueNo}
        </h1>
        <p className="text-lg text-gray-700 mb-1">{issue.title}</p>
        <p className="text-gray-500">Период: {issue.dateRange} • Сигналов: {issueItems.length}</p>
      </div>

      {issueItems.length === 0 ? (
        <p className="text-gray-500 py-8 text-center">
          Сигналы для этого выпуска пока не добавлены
        </p>
      ) : (
        <div className="space-y-4">
          {issueItems.map(item => (
            <ItemCard key={item.id} item={item} rubric={rubricMap[item.rubric]} />
          ))}
        </div>
      )}
    </div>
  );
}
