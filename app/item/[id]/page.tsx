import { getItemWithComputed, loadAllItems, loadRubrics, loadItem } from '@/lib/items';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, ExternalLink, AlertTriangle, RefreshCw, Link2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const items = loadAllItems();
  return items.map(item => ({ id: item.id }));
}

// Helper to get signal content with fallbacks
function getThesis(item: ReturnType<typeof getItemWithComputed>): string {
  if (!item) return '';
  if (item.signal_thesis) return item.signal_thesis;
  if (item.summary && item.summary.length > 0) return item.summary[0];
  return item.title;
}

function getImpact(item: ReturnType<typeof getItemWithComputed>): string {
  if (!item) return '';
  if (item.signal_impact) return item.signal_impact;
  if (item.summary && item.summary.length > 1) {
    return item.summary.slice(1, 3).join(' ');
  }
  return '';
}

function getNextStep(item: ReturnType<typeof getItemWithComputed>): string | null {
  if (!item) return null;
  if (item.signal_next_step) return item.signal_next_step;
  return null;
}

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getItemWithComputed(id);
  
  if (!item) {
    notFound();
  }

  const rubrics = loadRubrics();
  const rubric = rubrics.find(r => r.id === item.rubric);
  
  // Find items this one supersedes
  const supersedes = item.relations?.filter(r => r.type === 'supersedes')?.map(r => {
    const target = loadItem(r.target_id);
    return target ? { id: r.target_id, title: target.title } : { id: r.target_id, title: r.target_id };
  }) ?? [];

  const thesis = getThesis(item);
  const impact = getImpact(item);
  const nextStep = getNextStep(item);

  return (
    <div>
      <Link href="/" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад к сигналам
      </Link>

      <article className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
        {/* Replaced by warning */}
        {item.replacedBy && (
          <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-orange-800 font-medium">Заменена более новой версией</p>
              <Link 
                href={`/item/${item.replacedBy}`}
                className="text-orange-700 hover:text-orange-900 underline text-sm"
              >
                Перейти к актуальной карточке → {item.replacedBy}
              </Link>
            </div>
          </div>
        )}

        {/* Metadata line */}
        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-4">
          {item.date_publish && (
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {item.date_publish}
            </span>
          )}
          {rubric && (
            <>
              <span className="text-gray-300">•</span>
              <Link 
                href={`/rubric/${rubric.slug}`}
                className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded hover:bg-blue-100 hover:text-blue-700"
              >
                {rubric.title}
              </Link>
            </>
          )}
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">{item.title}</h1>

        {/* Signal Blocks */}
        <div className="space-y-5 mb-8">
          {/* Block 1: Тезис */}
          <div className="border-l-4 border-blue-400 pl-4 py-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Тезис</p>
            <p className="text-gray-800 text-base leading-relaxed">{thesis}</p>
          </div>
          
          {/* Block 2: Практическое значение */}
          {impact && (
            <div className="border-l-4 border-emerald-400 pl-4 py-1">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Практическое значение</p>
              <p className="text-gray-700 text-base leading-relaxed">{impact}</p>
            </div>
          )}
          
          {/* Block 3: Следующий шаг */}
          {nextStep && (
            <div className="border-l-4 border-amber-400 pl-4 py-1">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Следующий шаг</p>
              <p className="text-gray-700 text-base leading-relaxed">{nextStep}</p>
            </div>
          )}
        </div>

        {/* Full Summary (expandable) */}
        {item.summary && item.summary.length > 0 && (
          <details className="mb-6">
            <summary className="text-sm font-semibold text-gray-500 cursor-pointer hover:text-gray-700 mb-2">
              Полное содержание ({item.summary.length} пунктов)
            </summary>
            <ul className="space-y-2 pl-4 mt-3">
              {item.summary.map((line, i) => (
                <li key={i} className="text-gray-700 flex items-start gap-2">
                  <span className="text-gray-400">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </details>
        )}

        {/* Supersedes info */}
        {supersedes.length > 0 && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-1">
              <RefreshCw className="w-4 h-4" />
              Заменяет
            </h3>
            <ul className="space-y-1">
              {supersedes.map(s => (
                <li key={s.id}>
                  <Link href={`/item/${s.id}`} className="text-blue-700 hover:underline">
                    {s.title} ({s.id})
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Tags */}
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 mb-3">Теги</h2>
          <div className="flex flex-wrap gap-2">
            {item.tags?.map(tag => (
              <Link
                key={tag}
                href={`/tag/${tag}`}
                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-blue-100 hover:text-blue-700 text-sm transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>

        {/* Sources */}
        {item.sources && item.sources.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-500 mb-3">Источники</h2>
            <ul className="space-y-3">
              {item.sources.map((source, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <ExternalLink className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <a 
                      href={source.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {source.title}
                    </a>
                    {source.is_primary && (
                      <span className="ml-2 px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                        primary
                      </span>
                    )}
                    <div className="text-gray-500 text-xs mt-0.5">
                      {source.source_type} • {source.accessed_at}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Telegram link */}
        {item.tg_post_url && (
          <div className="mb-6">
            <a 
              href={item.tg_post_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm transition-colors"
            >
              <Link2 className="w-4 h-4" />
              Pulse-пост в Telegram
            </a>
          </div>
        )}

        {/* Footer meta */}
        <div className="pt-4 border-t border-gray-200 text-xs text-gray-400">
          <p>ID: {item.id} • Создано: {item.created_at?.split('T')[0]} • Обновлено: {item.updated_at?.split('T')[0]}</p>
        </div>
      </article>
    </div>
  );
}
