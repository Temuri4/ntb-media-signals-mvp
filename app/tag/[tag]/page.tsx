import { getItemsByTag, loadTags, loadRubrics } from '@/lib/items';
import { ItemCard } from '@/components/item-card';
import Link from 'next/link';
import { ArrowLeft, Tag } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const tags = loadTags();
  const allTags = [...(tags.types ?? []), ...(tags.topics ?? [])];
  return allTags.map(tag => ({ tag }));
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  const items = getItemsByTag(tag);
  const rubrics = loadRubrics();
  const rubricMap = Object.fromEntries(rubrics.map(r => [r.id, r]));

  return (
    <div>
      <Link href="/" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Tag className="w-6 h-6 text-blue-600" />
          #{tag}
        </h1>
        <p className="text-gray-500">Публичных карточек: {items.length}</p>
      </div>

      {items.length === 0 ? (
        <p className="text-gray-500">Нет карточек с этим тегом</p>
      ) : (
        <div className="space-y-4">
          {items.map(item => (
            <ItemCard key={item.id} item={item} rubric={rubricMap[item.rubric]} />
          ))}
        </div>
      )}
    </div>
  );
}
