import Link from 'next/link';
import { Item, Rubric } from '@/lib/types';
import { ArrowRight } from 'lucide-react';

interface ItemCardProps {
  item: Item;
  showStatus?: boolean; // only for admin views
  rubric?: Rubric;
}

// Signal blocks with safe fallbacks (no JSON migration needed)
function getThesis(item: Item): string {
  if (item.signal_thesis && item.signal_thesis.trim()) return item.signal_thesis.trim();
  // For "signals" thesis should be a crisp statement, title is the best fallback
  return (item.title ?? '').trim();
}

function getImpact(item: Item): string {
  if (item.signal_impact && item.signal_impact.trim()) return item.signal_impact.trim();

  // Fallback: use 1–2 summary lines (skip the first if it looks like a thesis duplicate)
  const lines = Array.isArray(item.summary) ? item.summary.filter(Boolean) : [];
  if (lines.length === 0) return '';

  // If the first line is too similar to title, prefer next lines
  const first = (lines[0] ?? '').trim();
  const title = (item.title ?? '').trim();

  const firstLooksLikeTitle =
    first && title && (first.toLowerCase() === title.toLowerCase());

  const sliceFrom = firstLooksLikeTitle ? 1 : 0;
  const chunk = lines.slice(sliceFrom, sliceFrom + 2).map(s => s.trim()).filter(Boolean);

  return chunk.join(' ');
}

function getNextStep(item: Item): string | null {
  if (item.signal_next_step && item.signal_next_step.trim()) return item.signal_next_step.trim();
  return null;
}

export function ItemCard({ item, showStatus = false, rubric }: ItemCardProps) {
  const thesis = getThesis(item);
  const impact = getImpact(item);
  const nextStep = getNextStep(item);

  const statusColors: Record<string, string> = {
    ARCHIVE: 'bg-green-100 text-green-800',
    CANDIDATE: 'bg-yellow-100 text-yellow-800',
    PULSE: 'bg-blue-100 text-blue-800',
  };

  const dateText = item.date_publish ?? item.created_at?.split('T')[0] ?? '';

  return (
    <article className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg hover:border-gray-300 transition-all duration-200 group">
      {/* Meta line: date + rubric */}
      <div className="flex items-center gap-3 text-sm text-gray-500 mb-3">
        <span>{dateText}</span>

        {rubric && (
          <>
            <span className="text-gray-300">•</span>
            <Link
              href={`/rubric/${rubric.slug}`}
              className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs hover:bg-blue-100 hover:text-blue-700"
            >
              {rubric.title}
            </Link>
          </>
        )}

        {/* Only show status in admin views */}
        {showStatus && (
          <>
            <span className="text-gray-300">•</span>
            <span
              className={`px-2 py-0.5 rounded text-xs font-medium ${
                statusColors[item.status] ?? 'bg-gray-100 text-gray-800'
              }`}
            >
              {item.status}
            </span>
          </>
        )}
      </div>

      {/* Title */}
      <Link href={`/item/${item.id}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 line-clamp-2 group-hover:text-blue-700 transition-colors">
          {item.title}
        </h3>
      </Link>

      {/* 3 Signal Blocks */}
      <div className="space-y-3 mb-4">
        {/* Block 1: Тезис */}
        {thesis && (
          <div className="border-l-2 border-blue-400 pl-3">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
              Ключевой тезис
            </p>
            <p className="text-gray-700 text-sm line-clamp-2">{thesis}</p>
          </div>
        )}

        {/* Block 2: Практическое значение */}
        {impact && (
          <div className="border-l-2 border-emerald-400 pl-3">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
              Практическое значение
            </p>
            <p className="text-gray-600 text-sm line-clamp-3">{impact}</p>
          </div>
        )}

        {/* Block 3: Следующий шаг */}
        {nextStep && (
          <div className="border-l-2 border-amber-400 pl-3">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
              Следующий шаг
            </p>
            <p className="text-gray-600 text-sm line-clamp-2">{nextStep}</p>
          </div>
        )}
      </div>

      {/* Footer: tags + open link */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex flex-wrap gap-1.5">
          {item.tags?.slice(0, 5).map(tag => (
            <Link
              key={tag}
              href={`/tag/${tag}`}
              className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs hover:bg-blue-100 hover:text-blue-700 transition-colors"
            >
              #{tag}
            </Link>
          ))}
          {(item.tags?.length ?? 0) > 5 && (
            <span className="px-2 py-0.5 text-xs text-gray-400">
              +{(item.tags?.length ?? 0) - 5}
            </span>
          )}
        </div>

        <Link
          href={`/item/${item.id}`}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          Открыть <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </article>
  );
}
