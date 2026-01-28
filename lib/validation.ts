import { Item, TagsDictionary, Rubric } from './types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface DoDCheckResult {
  passed: boolean;
  checks: {
    id: string;
    label: string;
    passed: boolean;
    required: boolean;
    message?: string;
  }[];
}

// Validate item against schema and ARCHIVE rules
export function validateItem(
  item: Item,
  rubrics: Rubric[],
  tags: TagsDictionary
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Basic validation
  if (!item.id) errors.push('Missing id');
  if (!item.title?.trim()) errors.push('Missing title');
  if (!Array.isArray(item.summary)) errors.push('Summary must be an array');
  if (!item.status) errors.push('Missing status');
  if (!item.rubric) errors.push('Missing rubric');
  if (!item.created_at) errors.push('Missing created_at');
  if (!item.updated_at) errors.push('Missing updated_at');

  // Check rubric exists
  if (item.rubric && !rubrics.find(r => r.id === item.rubric)) {
    errors.push(`Rubric '${item.rubric}' not found in dictionary`);
  }

  // ARCHIVE-specific validation
  if (item.status === 'ARCHIVE') {
    // Summary 3-7 lines
    if (!Array.isArray(item.summary) || item.summary.length < 3 || item.summary.length > 7) {
      errors.push('ARCHIVE items must have 3-7 summary lines');
    }

    // Tags 3-10
    if (!Array.isArray(item.tags) || item.tags.length < 3 || item.tags.length > 10) {
      errors.push('ARCHIVE items must have 3-10 tags');
    }

    // At least one type tag
    const typeTags = item.tags?.filter(t => tags.types.includes(t)) ?? [];
    if (typeTags.length !== 1) {
      errors.push('ARCHIVE items must have exactly 1 type tag');
    }

    // 1-2 topic tags
    const topicTags = item.tags?.filter(t => tags.topics.includes(t)) ?? [];
    if (topicTags.length < 1 || topicTags.length > 2) {
      errors.push('ARCHIVE items must have 1-2 topic tags');
    }

    // Sources required
    if (!item.sources || item.sources.length === 0) {
      errors.push('ARCHIVE items must have at least 1 source');
    } else {
      // Check sources have required fields
      for (let i = 0; i < item.sources.length; i++) {
        const s = item.sources[i];
        if (!s.title) errors.push(`Source ${i + 1}: missing title`);
        if (!s.url) errors.push(`Source ${i + 1}: missing url`);
        if (!s.accessed_at) errors.push(`Source ${i + 1}: missing accessed_at`);
        if (!s.source_type) errors.push(`Source ${i + 1}: missing source_type`);
      }

      // Check for primary source
      const primarySources = item.sources.filter(s => s.is_primary);
      if (primarySources.length === 0) {
        warnings.push('No primary source marked (recommended)');
      } else if (primarySources.length > 1) {
        warnings.push('Multiple primary sources marked');
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

// Definition of Done checklist for admin UI
export function checkDefinitionOfDone(
  item: Item,
  rubrics: Rubric[],
  tags: TagsDictionary
): DoDCheckResult {
  const checks: DoDCheckResult['checks'] = [];
  const isArchive = item.status === 'ARCHIVE';

  // A) BASIC
  checks.push({
    id: 'title',
    label: 'Title present',
    passed: !!item.title?.trim(),
    required: true,
  });

  checks.push({
    id: 'summary',
    label: 'Summary has 3-7 lines',
    passed: Array.isArray(item.summary) && item.summary.length >= 3 && item.summary.length <= 7,
    required: isArchive,
    message: `Current: ${item.summary?.length ?? 0} lines`,
  });

  checks.push({
    id: 'rubric',
    label: 'Rubric selected',
    passed: !!item.rubric && rubrics.some(r => r.id === item.rubric),
    required: true,
  });

  // B) TAGS
  const tagCount = item.tags?.length ?? 0;
  checks.push({
    id: 'tags_count',
    label: 'Tags count 3-10',
    passed: tagCount >= 3 && tagCount <= 10,
    required: isArchive,
    message: `Current: ${tagCount} tags`,
  });

  const typeTags = item.tags?.filter(t => tags.types.includes(t)) ?? [];
  checks.push({
    id: 'type_tag',
    label: 'Has exactly 1 type tag',
    passed: typeTags.length === 1,
    required: isArchive,
    message: `Found: ${typeTags.join(', ') || 'none'}`,
  });

  const topicTags = item.tags?.filter(t => tags.topics.includes(t)) ?? [];
  checks.push({
    id: 'topic_tags',
    label: 'Has 1-2 topic tags',
    passed: topicTags.length >= 1 && topicTags.length <= 2,
    required: isArchive,
    message: `Found: ${topicTags.join(', ') || 'none'}`,
  });

  // C) SOURCES
  const sourceCount = item.sources?.length ?? 0;
  checks.push({
    id: 'has_sources',
    label: 'Has at least 1 source',
    passed: sourceCount >= 1,
    required: isArchive,
  });

  const primarySources = item.sources?.filter(s => s.is_primary) ?? [];
  checks.push({
    id: 'primary_source',
    label: 'Has primary source marked',
    passed: primarySources.length === 1,
    required: false,
  });

  const allSourcesComplete = item.sources?.every(
    s => s.title && s.url && s.accessed_at && s.source_type
  ) ?? false;
  checks.push({
    id: 'sources_complete',
    label: 'All sources have required fields',
    passed: sourceCount === 0 || allSourcesComplete,
    required: isArchive,
  });

  // D) TELEGRAM
  if (item.tg_post_url) {
    const urlValid = /^https?:\/\/.+/.test(item.tg_post_url);
    checks.push({
      id: 'tg_url_valid',
      label: 'Telegram URL is valid',
      passed: urlValid,
      required: false,
    });
  }

  // E) VISIBILITY
  checks.push({
    id: 'visibility',
    label: 'Visibility is set',
    passed: !!item.visibility,
    required: false,
  });

  const requiredPassed = checks.filter(c => c.required).every(c => c.passed);

  return {
    passed: requiredPassed,
    checks,
  };
}
