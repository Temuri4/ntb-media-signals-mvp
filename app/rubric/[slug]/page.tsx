import { getItemsByRubric, loadRubrics } from '@/lib/items';
import { ItemCard } from '@/components/item-card';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FolderOpen } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const rubrics = loadRubrics();
  return rubrics.map(r => ({ slug: r.slug }));
}

export default async function RubricPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rubrics = loadRubrics();
  const rubric = rubrics.find(r => r.slug === slug);
  
  if (!rubric) {
    notFound();
  }

  const items = getItemsByRubric(slug);

  return (
    <div>
      <Link href="/" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FolderOpen className="w-6 h-6 text-blue-600" />
          {rubric.title}
        </h1>
        <p className="text-gray-500">Публичных карточек: {items.length}</p>
      </div>

      {items.length === 0 ? (
        <p className="text-gray-500">Нет карточек в этой рубрике</p>
      ) : (
        <div className="space-y-4">
          {items.map(item => (
            <ItemCard key={item.id} item={item} rubric={rubric} />
          ))}
        </div>
      )}
    </div>
  );
}
