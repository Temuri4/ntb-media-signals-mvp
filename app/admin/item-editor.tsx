'use client';

import { useState, useEffect } from 'react';
import { Item, Rubric, TagsDictionary, Source, Relation, ItemStatus, Visibility, SourceType } from '@/lib/types';
import { checkDefinitionOfDone, DoDCheckResult } from '@/lib/validation';
import { useRouter } from 'next/navigation';
import { Check, X, AlertTriangle, Copy, Link2, Plus, Trash2 } from 'lucide-react';

interface ItemEditorProps {
  item?: Item;
  rubrics: Rubric[];
  tags: TagsDictionary;
}

const defaultItem: Partial<Item> = {
  title: '',
  summary: ['', '', ''],
  status: 'CANDIDATE',
  rubric: '',
  tags: [],
  date_event: '',
  date_publish: new Date().toISOString().split('T')[0],
  sources: [],
  relations: [],
  visibility: 'public',
  review: { needs_review: false },
  tg_post_url: '',
};

export function ItemEditor({ item, rubrics, tags }: ItemEditorProps) {
  const router = useRouter();
  const isNew = !item;
  
  const [formData, setFormData] = useState<Partial<Item>>(() => {
    if (item) return { ...item };
    return { ...defaultItem };
  });
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedId, setSavedId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  
  // Calculate DoD
  const dod = checkDefinitionOfDone(
    formData as Item,
    rubrics,
    tags
  );

  const canPublishAsArchive = dod.passed;
  const allTags = [...(tags.types ?? []), ...(tags.topics ?? [])];

  const updateField = <K extends keyof Item>(field: K, value: Item[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (targetStatus: ItemStatus) => {
    if (targetStatus === 'ARCHIVE' && !canPublishAsArchive) {
      setError('DoD не выполнен — нельзя опубликовать как ARCHIVE');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const payload = {
        ...formData,
        status: targetStatus,
        summary: (formData.summary ?? []).filter(s => s.trim()),
      };

      const res = await fetch('/api/admin/items', {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.error ?? 'Ошибка сохранения');
      }

      const data = await res.json();
      setSavedId(data?.id);
      
      if (isNew) {
        router.push(`/admin/edit/${data?.id}`);
      } else {
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const itemUrl = item?.id ? `${typeof window !== 'undefined' ? window.location.origin : ''}/item/${item.id}` : '';
  const issueUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/issue/2`;
  
  // Helper to get signal content with fallbacks for Telegram helper
  const getThesis = (): string => {
    if (formData.signal_thesis) return formData.signal_thesis;
    if (formData.summary && formData.summary.length > 0 && formData.summary[0]) return formData.summary[0];
    return formData.title ?? '';
  };
  
  const getImpact = (): string => {
    if (formData.signal_impact) return formData.signal_impact;
    if (formData.summary && formData.summary.length > 1) {
      return formData.summary.slice(1, 3).filter(Boolean).join(' ');
    }
    return '';
  };
  
  const getNextStep = (): string => {
    return formData.signal_next_step ?? '';
  };

  // Build Telegram text with signal blocks
  const telegramText = item?.id 
    ? [
        `📌 Тезис: ${getThesis()}`,
        ``,
        `💡 Значение: ${getImpact()}`,
        getNextStep() ? `\n🎯 Следующий шаг: ${getNextStep()}` : '',
        ``,
        `🔗 Карточка: ${itemUrl}`,
        `📚 Выпуск: ${issueUrl}`,
      ].filter(Boolean).join('\n')
    : '';

  // Summary management
  const addSummaryLine = () => {
    const current = formData.summary ?? [];
    if (current.length < 7) {
      updateField('summary', [...current, '']);
    }
  };

  const updateSummaryLine = (index: number, value: string) => {
    const current = [...(formData.summary ?? [])];
    current[index] = value;
    updateField('summary', current);
  };

  const removeSummaryLine = (index: number) => {
    const current = formData.summary ?? [];
    if (current.length > 3) {
      updateField('summary', current.filter((_, i) => i !== index));
    }
  };

  // Source management
  const addSource = () => {
    const current = formData.sources ?? [];
    updateField('sources', [
      ...current,
      { title: '', url: '', accessed_at: new Date().toISOString().split('T')[0], source_type: 'media' as SourceType, is_primary: current.length === 0 }
    ]);
  };

  const updateSource = (index: number, field: keyof Source, value: unknown) => {
    const current = [...(formData.sources ?? [])];
    current[index] = { ...current[index], [field]: value } as Source;
    updateField('sources', current);
  };

  const removeSource = (index: number) => {
    updateField('sources', (formData.sources ?? []).filter((_, i) => i !== index));
  };

  // Relation management
  const addSupersedes = () => {
    const targetId = prompt('Введите ID карточки, которую заменяет данная (supersedes):');
    if (targetId?.trim()) {
      const current = formData.relations ?? [];
      updateField('relations', [...current, { type: 'supersedes' as const, target_id: targetId.trim() }]);
    }
  };

  const removeRelation = (index: number) => {
    updateField('relations', (formData.relations ?? []).filter((_, i) => i !== index));
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Main form */}
      <div className="lg:col-span-2 space-y-6">
        {/* Title */}
        <div className="bg-white rounded-lg border p-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Заголовок *</label>
          <input
            type="text"
            value={formData.title ?? ''}
            onChange={(e) => updateField('title', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Заголовок карточки"
          />
        </div>

        {/* Summary */}
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">
              Содержание (3-7 строк) *
            </label>
            <button
              type="button"
              onClick={addSummaryLine}
              disabled={(formData.summary?.length ?? 0) >= 7}
              className="text-sm text-blue-600 hover:text-blue-700 disabled:opacity-50 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Добавить строку
            </button>
          </div>
          <div className="space-y-2">
            {(formData.summary ?? []).map((line, i) => (
              <div key={i} className="flex gap-2">
                <input
                  type="text"
                  value={line}
                  onChange={(e) => updateSummaryLine(i, e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-lg text-sm"
                  placeholder={`Строка ${i + 1}`}
                />
                <button
                  type="button"
                  onClick={() => removeSummaryLine(i)}
                  disabled={(formData.summary?.length ?? 0) <= 3}
                  className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Rubric & Tags */}
        <div className="bg-white rounded-lg border p-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Рубрика *</label>
              <select
                value={formData.rubric ?? ''}
                onChange={(e) => updateField('rubric', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="">Выберите...</option>
                {rubrics.map(r => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Видимость</label>
              <select
                value={formData.visibility ?? 'public'}
                onChange={(e) => updateField('visibility', e.target.value as Visibility)}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="public">public</option>
                <option value="internal">internal</option>
              </select>
            </div>
          </div>
          
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Теги (3-10 для ARCHIVE)</label>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => {
                const isSelected = (formData.tags ?? []).includes(tag);
                const isType = (tags.types ?? []).includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      const current = formData.tags ?? [];
                      if (isSelected) {
                        updateField('tags', current.filter(t => t !== tag));
                      } else {
                        updateField('tags', [...current, tag]);
                      }
                    }}
                    className={`px-2 py-1 rounded text-sm border transition-colors ${
                      isSelected 
                        ? isType 
                          ? 'bg-purple-100 border-purple-300 text-purple-800' 
                          : 'bg-blue-100 border-blue-300 text-blue-800'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    #{tag}
                    {isType && <span className="ml-1 text-xs opacity-60">(type)</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dates */}
        <div className="bg-white rounded-lg border p-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Дата события</label>
              <input
                type="date"
                value={formData.date_event ?? ''}
                onChange={(e) => updateField('date_event', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Дата публикации</label>
              <input
                type="date"
                value={formData.date_publish ?? ''}
                onChange={(e) => updateField('date_publish', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Sources */}
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-gray-700">Источники *</label>
            <button
              type="button"
              onClick={addSource}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Добавить
            </button>
          </div>
          <div className="space-y-4">
            {(formData.sources ?? []).map((source, i) => (
              <div key={i} className="p-3 bg-gray-50 rounded-lg space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={source.title}
                    onChange={(e) => updateSource(i, 'title', e.target.value)}
                    placeholder="Название источника"
                    className="flex-1 px-3 py-1.5 border rounded text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeSource(i)}
                    className="p-1.5 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="url"
                  value={source.url}
                  onChange={(e) => updateSource(i, 'url', e.target.value)}
                  placeholder="URL"
                  className="w-full px-3 py-1.5 border rounded text-sm"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={source.source_type}
                    onChange={(e) => updateSource(i, 'source_type', e.target.value)}
                    className="px-3 py-1.5 border rounded text-sm"
                  >
                    <option value="official">official</option>
                    <option value="media">media</option>
                    <option value="research">research</option>
                    <option value="social">social</option>
                    <option value="internal">internal</option>
                  </select>
                  <input
                    type="date"
                    value={source.accessed_at}
                    onChange={(e) => updateSource(i, 'accessed_at', e.target.value)}
                    className="px-3 py-1.5 border rounded text-sm"
                  />
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={source.is_primary ?? false}
                      onChange={(e) => updateSource(i, 'is_primary', e.target.checked)}
                    />
                    primary
                  </label>
                </div>
              </div>
            ))}
            {(formData.sources?.length ?? 0) === 0 && (
              <p className="text-sm text-gray-500">Добавьте хотя бы один источник</p>
            )}
          </div>
        </div>

        {/* Relations */}
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-gray-700">Связи (supersedes)</label>
            <button
              type="button"
              onClick={addSupersedes}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Добавить supersedes
            </button>
          </div>
          <div className="space-y-2">
            {(formData.relations ?? []).map((rel, i) => (
              <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">{rel.type}</span>
                <span className="text-sm font-mono">→ {rel.target_id}</span>
                <button
                  type="button"
                  onClick={() => removeRelation(i)}
                  className="ml-auto p-1 text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {(formData.relations?.length ?? 0) === 0 && (
              <p className="text-sm text-gray-500">Нет связей</p>
            )}
          </div>
        </div>

        {/* Review */}
        <div className="bg-white rounded-lg border p-4">
          <label className="text-sm font-medium text-gray-700 mb-3 block">Проверка</label>
          <div className="space-y-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.review?.needs_review ?? false}
                onChange={(e) => updateField('review', { needs_review: e.target.checked, review_due: formData.review?.review_due, last_reviewed_at: formData.review?.last_reviewed_at })}
              />
              <span className="text-sm">needs_review</span>
            </label>
            <div>
              <label className="block text-sm text-gray-600 mb-1">review_due</label>
              <input
                type="date"
                value={formData.review?.review_due ?? ''}
                onChange={(e) => updateField('review', { needs_review: formData.review?.needs_review ?? false, ...formData.review, review_due: e.target.value || undefined })}
                className="px-3 py-1.5 border rounded text-sm"
              />
            </div>
          </div>
        </div>

        {/* Signal Fields (optional, with fallbacks) */}
        <div className="bg-white rounded-lg border p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Поля сигнала (опционально)</h3>
          <p className="text-xs text-gray-500 mb-4">Если пусто — будет использован fallback из summary</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Тезис (signal_thesis)</label>
              <input
                type="text"
                value={(formData as Record<string, unknown>).signal_thesis as string ?? ''}
                onChange={(e) => updateField('signal_thesis' as keyof Item, e.target.value as never)}
                placeholder="Fallback: summary[0]"
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Практическое значение (signal_impact)</label>
              <textarea
                value={(formData as Record<string, unknown>).signal_impact as string ?? ''}
                onChange={(e) => updateField('signal_impact' as keyof Item, e.target.value as never)}
                placeholder="Fallback: summary[1-2]"
                rows={2}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Следующий шаг (signal_next_step)</label>
              <input
                type="text"
                value={(formData as Record<string, unknown>).signal_next_step as string ?? ''}
                onChange={(e) => updateField('signal_next_step' as keyof Item, e.target.value as never)}
                placeholder="Скрыт если пусто"
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        {/* Issue tracking */}
        <div className="bg-white rounded-lg border p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Выпуск</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">issue_no</label>
              <input
                type="number"
                value={(formData as Record<string, unknown>).issue_no as number ?? ''}
                onChange={(e) => updateField('issue_no' as keyof Item, e.target.value ? parseInt(e.target.value) : undefined as never)}
                placeholder="2"
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">issue_id</label>
              <input
                type="text"
                value={(formData as Record<string, unknown>).issue_id as string ?? ''}
                onChange={(e) => updateField('issue_id' as keyof Item, e.target.value as never)}
                placeholder="vp2-2026-02"
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        {/* Telegram */}
        <div className="bg-white rounded-lg border p-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Telegram URL</label>
          <input
            type="url"
            value={formData.tg_post_url ?? ''}
            onChange={(e) => updateField('tg_post_url', e.target.value)}
            placeholder="https://t.me/channel/123"
            className="w-full px-3 py-2 border rounded-lg text-sm"
          />
        </div>
      </div>

      {/* Sidebar: DoD + Actions */}
      <div className="space-y-6">
        {/* Definition of Done */}
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-medium text-gray-900 mb-3">Definition of Done</h3>
          <div className="space-y-2">
            {dod.checks.map(check => (
              <div key={check.id} className="flex items-start gap-2">
                {check.passed ? (
                  <Check className="w-4 h-4 text-green-500 mt-0.5" />
                ) : check.required ? (
                  <X className="w-4 h-4 text-red-500 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                )}
                <div>
                  <span className={`text-sm ${check.passed ? 'text-gray-700' : check.required ? 'text-red-700' : 'text-yellow-700'}`}>
                    {check.label}
                    {check.required && <span className="text-red-500"> *</span>}
                  </span>
                  {check.message && (
                    <p className="text-xs text-gray-500">{check.message}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {!canPublishAsArchive && (
            <div className="mt-4 p-2 bg-red-50 rounded text-sm text-red-700">
              Нельзя опубликовать как ARCHIVE — DoD не выполнен
            </div>
          )}
        </div>

        {/* Telegram helpers */}
        {item?.id && (
          <div className="bg-white rounded-lg border p-4">
            <h3 className="font-medium text-gray-900 mb-3">Telegram</h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => copyToClipboard(itemUrl, 'url')}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm"
              >
                <Copy className="w-4 h-4" />
                {copied === 'url' ? 'Скопировано!' : 'Copy Item URL'}
              </button>
              <button
                type="button"
                onClick={() => copyToClipboard(telegramText, 'tg')}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm"
              >
                <Link2 className="w-4 h-4" />
                {copied === 'tg' ? 'Скопировано!' : 'Copy Telegram Update'}
              </button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="bg-white rounded-lg border p-4">
          <h3 className="font-medium text-gray-900 mb-3">Действия</h3>
          
          {error && (
            <div className="mb-3 p-2 bg-red-50 text-red-700 rounded text-sm">
              {error}
            </div>
          )}
          
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handleSubmit(formData.status as ItemStatus ?? 'CANDIDATE')}
              disabled={saving}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 text-sm"
            >
              {saving ? 'Сохранение...' : 'Save Draft'}
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('CANDIDATE')}
              disabled={saving}
              className="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 text-sm"
            >
              Set as CANDIDATE
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('ARCHIVE')}
              disabled={saving || !canPublishAsArchive}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm"
            >
              Publish as ARCHIVE
            </button>
          </div>
        </div>

        {/* View link */}
        {item?.id && (
          <a
            href={`/item/${item.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center px-4 py-2 border border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50 text-sm"
          >
            Открыть карточку →
          </a>
        )}
      </div>
    </div>
  );
}
