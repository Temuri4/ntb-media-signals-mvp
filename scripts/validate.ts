import fs from 'fs';
import path from 'path';

interface Source {
  title: string;
  url: string;
  accessed_at: string;
  source_type: string;
  is_primary?: boolean;
}

interface Relation {
  type: string;
  target_id: string;
}

interface Item {
  id: string;
  title: string;
  summary: string[];
  status: string;
  rubric: string;
  tags: string[];
  sources?: Source[];
  relations?: Relation[];
  visibility?: string;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

interface Rubric {
  id: string;
  title: string;
  slug: string;
}

interface TagsDictionary {
  types: string[];
  topics: string[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const ITEMS_DIR = path.join(DATA_DIR, 'items');
const DICTIONARIES_DIR = path.join(DATA_DIR, 'dictionaries');

let errors: string[] = [];
let warnings: string[] = [];

function loadJson<T>(filePath: string): T | null {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content) as T;
  } catch (e) {
    errors.push(`Failed to load/parse: ${filePath}`);
    return null;
  }
}

function validateItem(item: Item, rubrics: Rubric[], tags: TagsDictionary): void {
  const prefix = `[${item.id}]`;

  // Basic required fields
  if (!item.id) errors.push(`${prefix} Missing id`);
  if (!item.title?.trim()) errors.push(`${prefix} Missing title`);
  if (!Array.isArray(item.summary)) errors.push(`${prefix} summary must be string[]`);
  if (!item.status) errors.push(`${prefix} Missing status`);
  if (!item.rubric) errors.push(`${prefix} Missing rubric`);
  if (!item.created_at) errors.push(`${prefix} Missing created_at`);
  if (!item.updated_at) errors.push(`${prefix} Missing updated_at`);

  // Check rubric exists
  if (item.rubric && !rubrics.find(r => r.id === item.rubric)) {
    errors.push(`${prefix} Rubric '${item.rubric}' not found in dictionary`);
  }

  // ARCHIVE-specific validation
  if (item.status === 'ARCHIVE') {
    // Summary 3-7 lines
    if (!Array.isArray(item.summary) || item.summary.length < 3 || item.summary.length > 7) {
      errors.push(`${prefix} ARCHIVE: summary must have 3-7 lines (has ${item.summary?.length ?? 0})`);
    }

    // Tags 3-10
    if (!Array.isArray(item.tags) || item.tags.length < 3 || item.tags.length > 10) {
      errors.push(`${prefix} ARCHIVE: must have 3-10 tags (has ${item.tags?.length ?? 0})`);
    }

    // At least one type tag
    const typeTags = item.tags?.filter(t => tags.types.includes(t)) ?? [];
    if (typeTags.length !== 1) {
      errors.push(`${prefix} ARCHIVE: must have exactly 1 type tag (has ${typeTags.length}: ${typeTags.join(', ') || 'none'})`);
    }

    // 1-2 topic tags
    const topicTags = item.tags?.filter(t => tags.topics.includes(t)) ?? [];
    if (topicTags.length < 1 || topicTags.length > 2) {
      errors.push(`${prefix} ARCHIVE: must have 1-2 topic tags (has ${topicTags.length}: ${topicTags.join(', ') || 'none'})`);
    }

    // Sources required
    if (!item.sources || item.sources.length === 0) {
      errors.push(`${prefix} ARCHIVE: must have at least 1 source`);
    } else {
      // Check sources have required fields
      for (let i = 0; i < item.sources.length; i++) {
        const s = item.sources[i];
        if (!s.title) errors.push(`${prefix} Source ${i + 1}: missing title`);
        if (!s.url) errors.push(`${prefix} Source ${i + 1}: missing url`);
        if (!s.accessed_at) errors.push(`${prefix} Source ${i + 1}: missing accessed_at`);
        if (!s.source_type) errors.push(`${prefix} Source ${i + 1}: missing source_type`);
      }

      // Check for primary source
      const primarySources = item.sources.filter(s => s.is_primary);
      if (primarySources.length === 0) {
        warnings.push(`${prefix} ARCHIVE: no primary source marked (recommended)`);
      } else if (primarySources.length > 1) {
        warnings.push(`${prefix} ARCHIVE: multiple primary sources marked`);
      }
    }
  }
}

function main(): void {
  console.log('\n🔍 Validating Pulse Archive data...\n');

  // Check directories exist
  if (!fs.existsSync(DATA_DIR)) {
    errors.push('data/ directory not found');
    printResults();
    process.exit(1);
  }

  // Load dictionaries
  const rubricsPath = path.join(DICTIONARIES_DIR, 'rubrics.json');
  const tagsPath = path.join(DICTIONARIES_DIR, 'tags.json');

  const rubrics = loadJson<Rubric[]>(rubricsPath) ?? [];
  const tags = loadJson<TagsDictionary>(tagsPath) ?? { types: [], topics: [] };

  console.log(`✅ Loaded ${rubrics.length} rubrics`);
  console.log(`✅ Loaded ${tags.types.length} type tags, ${tags.topics.length} topic tags`);

  // Validate rubrics
  for (const rubric of rubrics) {
    if (!rubric.id) errors.push(`Rubric missing id`);
    if (!rubric.title) errors.push(`Rubric ${rubric.id}: missing title`);
    if (!rubric.slug) errors.push(`Rubric ${rubric.id}: missing slug`);
  }

  // Load and validate items
  if (!fs.existsSync(ITEMS_DIR)) {
    warnings.push('data/items/ directory not found (no items yet)');
  } else {
    const files = fs.readdirSync(ITEMS_DIR).filter(f => f.endsWith('.json'));
    console.log(`\n📝 Validating ${files.length} items...\n`);

    for (const file of files) {
      const item = loadJson<Item>(path.join(ITEMS_DIR, file));
      if (item) {
        // Check filename matches id
        const expectedFilename = `${item.id}.json`;
        if (file !== expectedFilename) {
          errors.push(`[${item.id}] Filename mismatch: ${file} should be ${expectedFilename}`);
        }
        validateItem(item, rubrics, tags);
      }
    }
  }

  printResults();
}

function printResults(): void {
  console.log('\n' + '='.repeat(50));
  
  if (warnings.length > 0) {
    console.log('\n⚠️  WARNINGS:');
    warnings.forEach(w => console.log(`   ${w}`));
  }

  if (errors.length > 0) {
    console.log('\n❌ ERRORS:');
    errors.forEach(e => console.log(`   ${e}`));
    console.log(`\n❌ Validation FAILED with ${errors.length} error(s)\n`);
    process.exit(1);
  } else {
    console.log('\n✅ Validation PASSED\n');
    process.exit(0);
  }
}

main();
