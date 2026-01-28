'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Search, FolderOpen } from 'lucide-react';
import { usePathname } from 'next/navigation';

export function Header() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 text-gray-900 hover:opacity-80 transition-opacity">
          {/* Desktop: full logo */}
          <div className="hidden sm:block relative h-16 w-auto">
            <Image
              src="/logo.png"
              alt="Публикации НТБ"
              height={64}
              width={480}
              className="h-16 w-auto object-contain"
              priority
            />
          </div>

          {/* Mobile: cropped book icon + short title */}
          <div className="sm:hidden flex items-center gap-2">
            <div className="relative w-12 h-12 overflow-hidden rounded">
              <Image
                src="/logo.png"
                alt="НТБ"
                height={48}
                width={48}
                className="h-12 w-auto object-cover object-left"
                priority
              />
            </div>
            <span className="font-semibold text-base text-gray-900">Сигналы недели</span>
          </div>
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            href="/search"
            className="flex items-center gap-1 text-gray-600 hover:text-blue-600 text-sm"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Поиск</span>
          </Link>

          {isAdmin ? (
            <Link
              href="/"
              className="flex items-center gap-1 text-gray-600 hover:text-blue-600 text-sm"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Архив</span>
            </Link>
          ) : (
            <Link
              href="/admin"
              className="flex items-center gap-1 text-gray-600 hover:text-blue-600 text-sm"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Админ</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
