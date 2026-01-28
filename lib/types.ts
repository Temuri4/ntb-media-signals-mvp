// KANON v1.1 Data Model Types

export type ItemStatus = 'PULSE' | 'CANDIDATE' | 'ARCHIVE';
export type SourceType = 'official' | 'media' | 'research' | 'social' | 'internal';
export type RelationType = 'follow_up' | 'same_topic' | 'supersedes' | 'contradicted_by';
export type Visibility = 'public' | 'internal';

export interface Source {
  title: string;
  url: string;
  accessed_at: string; // YYYY-MM-DD
  source_type: SourceType;
  is_primary?: boolean;
}

export interface Relation {
  type: RelationType;
  target_id: string;
}

export interface Review {
  needs_review: boolean;
  review_due?: string; // YYYY-MM-DD
  last_reviewed_at?: string; // YYYY-MM-DD
}

export interface Item {
  id: string;
  title: string;
  summary: string[]; // 3-7 lines
  status: ItemStatus;
  rubric: string;
  tags: string[];
  date_event?: string;
  date_publish?: string;
  created_at: string;
  updated_at: string;
  sources?: Source[];
  permanent_url?: string;
  status_reason?: string;
  relations?: Relation[];
  review?: Review;
  local_copy_url?: string;
  visibility?: Visibility;
  tg_post_url?: string;
  tg_channel?: string;
  tg_message_id?: string | number;
  // Signal display fields (optional, with fallbacks)
  signal_thesis?: string;
  signal_impact?: string;
  signal_next_step?: string;
  // Issue tracking
  issue_no?: number;
  issue_id?: string;
}

export interface Rubric {
  id: string;
  title: string;
  slug: string;
}

export interface TagsDictionary {
  types: string[];
  topics: string[];
}

export interface ItemWithComputed extends Item {
  replacedBy?: string; // computed from incoming supersedes
}
