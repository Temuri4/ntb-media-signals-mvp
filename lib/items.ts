import fs from 'fs';
import path from 'path';
import { Item, ItemWithComputed, Rubric, TagsDictionary, Source, Relation, Review } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const ITEMS_DIR = path.join(DATA_DIR, 'items');
const DICTIONARIES_DIR = path.join(DATA_DIR, 'dictionaries');

// Ensure directories exist
export function ensureDirectories(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ITEMS_DIR)) fs.mkdirSync(ITEMS_DIR, { recursive: true });
  if (!fs.existsSync(DICTIONARIES_DIR)) fs.mkdirSync(DICTIONARIES_DIR, { recursive: true });
}

// Load all items
export function loadAllItems(): Item[] {
  ensureDirectories();
  if (!fs.existsSync(ITEMS_DIR)) return [];
  
  const files = fs.readdirSync(ITEMS_DIR).filter(f => f.endsWith('.json'));
  const items: Item[] = [];
  
  for (const file of files) {
    try {
      const content = fs.readFileSync(path.join(ITEMS_DIR, file), 'utf-8');
      items.push(JSON.parse(content));
    } catch (e) {
      console.error(`Failed to load ${file}:`, e);
    }
  }
  
  return items;
}

// Load item by ID
export function loadItem(id: string): Item | null {
  const filePath = path.join(ITEMS_DIR, `${id}.json`);
  if (!fs.existsSync(filePath)) return null;
  
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (e) {
    console.error(`Failed to load item ${id}:`, e);
    return null;
  }
}

// Save item
export function saveItem(item: Item): void {
  ensureDirectories();
  const filePath = path.join(ITEMS_DIR, `${item.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(item, null, 2), 'utf-8');
}

// Generate next ID for a date
export function generateId(date: string): string {
  const items = loadAllItems();
  const datePrefix = date; // YYYY-MM-DD
  
  const existingIds = items
    .map(i => i.id)
    .filter(id => id.startsWith(datePrefix))
    .map(id => {
      const parts = id.split('_');
      return parseInt(parts[1] || '0', 10);
    });
  
  const maxNum = existingIds.length > 0 ? Math.max(...existingIds) : 0;
  const nextNum = String(maxNum + 1).padStart(4, '0');
  
  return `${datePrefix}_${nextNum}`;
}

// Compute "replaced by" for all items
export function computeReplacedBy(items: Item[]): Map<string, string> {
  const replacedByMap = new Map<string, string>();
  
  for (const item of items) {
    const supersedes = item.relations?.filter(r => r.type === 'supersedes') ?? [];
    for (const rel of supersedes) {
      replacedByMap.set(rel.target_id, item.id);
    }
  }
  
  return replacedByMap;
}

// Get item with computed fields
export function getItemWithComputed(id: string): ItemWithComputed | null {
  const item = loadItem(id);
  if (!item) return null;
  
  const allItems = loadAllItems();
  const replacedByMap = computeReplacedBy(allItems);
  
  return {
    ...item,
    replacedBy: replacedByMap.get(id),
  };
}

// Get public items for rubric
export function getItemsByRubric(slug: string): Item[] {
  const rubrics = loadRubrics();
  const rubric = rubrics.find(r => r.slug === slug);
  if (!rubric) return [];
  
  return loadAllItems()
    .filter(i => i.rubric === rubric.id && (i.visibility ?? 'public') === 'public')
    .sort((a, b) => {
      const dateA = a.date_publish || a.created_at;
      const dateB = b.date_publish || b.created_at;
      return dateB.localeCompare(dateA);
    });
}

// Get public items by tag
export function getItemsByTag(tag: string): Item[] {
  return loadAllItems()
    .filter(i => i.tags.includes(tag) && (i.visibility ?? 'public') === 'public')
    .sort((a, b) => {
      const dateA = a.date_publish || a.created_at;
      const dateB = b.date_publish || b.created_at;
      return dateB.localeCompare(dateA);
    });
}

// Search items
export function searchItems(query: string): Item[] {
  const q = query.toLowerCase();
  return loadAllItems()
    .filter(i => {
      if ((i.visibility ?? 'public') !== 'public') return false;
      const titleMatch = i.title.toLowerCase().includes(q);
      const summaryMatch = i.summary.some(line => line.toLowerCase().includes(q));
      return titleMatch || summaryMatch;
    })
    .sort((a, b) => {
      const dateA = a.date_publish || a.created_at;
      const dateB = b.date_publish || b.created_at;
      return dateB.localeCompare(dateA);
    });
}

// Get candidates
export function getCandidates(): Item[] {
  return loadAllItems()
    .filter(i => i.status === 'CANDIDATE')
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

// Get items needing review
export function getItemsNeedingReview(): Item[] {
  const today = new Date().toISOString().split('T')[0];
  return loadAllItems().filter(i => {
    if (i.review?.needs_review) return true;
    if (i.review?.review_due && i.review.review_due <= today) return true;
    return false;
  });
}

// Load rubrics
export function loadRubrics(): Rubric[] {
  const filePath = path.join(DICTIONARIES_DIR, 'rubrics.json');
  if (!fs.existsSync(filePath)) return [];
  
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (e) {
    return [];
  }
}

// Load tags dictionary
export function loadTags(): TagsDictionary {
  const filePath = path.join(DICTIONARIES_DIR, 'tags.json');
  if (!fs.existsSync(filePath)) return { types: [], topics: [] };
  
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (e) {
    return { types: [], topics: [] };
  }
}
