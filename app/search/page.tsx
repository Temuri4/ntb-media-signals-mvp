'use client';

import { useState, useEffect } from 'react';
import { ItemCard } from '@/components/item-card';
import { Search, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Item } from '@/lib/types';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const search = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data?.items ?? []);
      } catch (e) {
        console.error('Search error:', e);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(search, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  return (
    <div>
      <Link href="/" className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Назад
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-4">
          <Search className="w-6 h-6 text-blue-600" />
          Поиск
        </h1>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Введите запрос для поиска..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {loading && (
        <p className="text-gray-500">Поиск...</p>
      )}

      {!loading && query && results.length === 0 && (
        <p className="text-gray-500">Ничего не найдено</p>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Найдено: {results.length}</p>
          {results.map(item => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
