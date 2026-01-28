# KANON v1.1 — Правила архива

## NON-NEGOTIABLE PRINCIPLE (KANON v1.1)

ARCHIVE is a truthful snapshot "as-of date" (never rewrite the past).

Freshness is achieved ONLY via a new Item that supersedes the old one:
- new Item has relation: supersedes -> old_item
- old Item UI shows "Replaced by …" (computed or stored)

Telegram is the operational "Pulse". Website is the "Archive". Only selected content becomes ARCHIVE.

## DATA MODEL (contract) — Item v1.1

### 1) Item (must-have)
- id: string (deterministic readable, e.g. YYYY-MM-DD_XXXX)
- title: string
- summary: string[] (3–7 lines)
- status: "PULSE" | "CANDIDATE" | "ARCHIVE"
- rubric: string (rubric id from dictionary)
- tags: string[] (3–10 for ARCHIVE; rules below)
- date_event?: string (YYYY-MM-DD)
- date_publish?: string (YYYY-MM-DD) // when the source/material was published
- created_at: string (ISO datetime)
- updated_at: string (ISO datetime)

### 2) Item fields required when status === "ARCHIVE" (Definition of Done)
- sources: Source[] (min 1, one is_primary=true)
- permanent_url: "/item/{id}" (rendered route must exist; store optional or compute)

### 3) Recommended fields (must exist in schema/types; may be empty)
- status_reason?: string (1 short line: why ARCHIVE/super/candidate/duplicate)
- relations?: Relation[] (typed; min types below)
- review?: {
    needs_review: boolean
    review_due?: string (YYYY-MM-DD)
    last_reviewed_at?: string (YYYY-MM-DD)
  }
- local_copy_url?: string (optional, for critical official sources later)
- visibility?: "public" | "internal" (internal items must not appear in public lists)

### 4) Telegram linkage fields (MVP-ready, no bot)
- tg_post_url?: string (full Telegram post URL)
- tg_channel?: string (optional)
- tg_message_id?: string | number (optional)

## Source type (must-have for ARCHIVE sources)

```typescript
Source:
- title: string
- url: string
- accessed_at: string (YYYY-MM-DD) // required
- source_type: "official" | "media" | "research" | "social" | "internal" // required
- is_primary?: boolean (exactly one primary recommended)
```

## Relation types (minimum)

```typescript
Relation:
- type: "follow_up" | "same_topic" | "supersedes" | "contradicted_by"
- target_id: string
```

## RULES (must enforce)

### A) Archive snapshot + supersedes (no rewriting)
- Updates that change rules/figures/deadlines => create NEW Item and add relations: supersedes -> old.
- Old item must show it has been replaced (UI).

### B) Tagging rules (ARCHIVE)
- rubric is always exactly 1.
- tags count for ARCHIVE must be 3–10.
- mandatory minimum for ARCHIVE tags:
  - 1 "type" tag (#signal/#doc/#case/#visual/#retro...)
  - 1–2 "topic" tags (from dictionary "topics")
- New tag creation policy is not enforced by code, but dictionary must exist.

### C) Dedup policy
- One canonical Item per primary source (or one event with multiple sources).
- If a duplicate is found:
  - do NOT publish as ARCHIVE.
  - set status="CANDIDATE" and status_reason="duplicate of {id}"
  - ensure UI/admin makes it easy to redirect humans to canonical.

### D) Sources + anti link-rot
- No sources => no ARCHIVE (validation must fail).
- For official sources that include deadlines/figures/conditions:
  - summary must contain key parameters (editorial rule; do not enforce strictly in code, but provide a checkbox/note in admin UI).

### E) Candidate discipline (MVP tracking)
- Provide fields needed to enforce later:
  - created_at, updated_at, review.needs_review, review.review_due
- Recommended defaults (configurable):
  - CANDIDATE SLA = 7 days
  - CANDIDATE WIP limit = 15 (do not hard-enforce in MVP, but provide a dashboard view)

## ADMIN "DEFINITION OF DONE" CHECKLIST (ARCHIVE QUALITY GATE)

### A) BASIC
- [ ] Title present (non-empty)
- [ ] Summary has 3–7 lines (string[] length 3..7)
- [ ] Rubric selected (must exist in rubrics.json)

### B) TAGS (KANON v1.1)
- [ ] Total tags count is 3–10 (for ARCHIVE only)
- [ ] Has exactly 1 "type" tag from tags.json.types
- [ ] Has 1–2 "topic" tags from tags.json.topics

### C) SOURCES (ARCHIVE DoD)
- [ ] Has at least 1 source
- [ ] Exactly one source marked is_primary=true (recommended)
- [ ] Each source has: title, url, accessed_at, source_type

### D) TELEGRAM LINKAGE (MVP-ready)
- [ ] tg_post_url present (optional; not required for ARCHIVE)

### E) RELATIONS (KANON v1.1)
- [ ] If this Item is an update that changes rules/figures/deadlines: relation supersedes -> old_id is set

### F) VISIBILITY
- [ ] visibility is set (default: public)

### G) REVIEW
- [ ] review.needs_review is set (default false)

## Status action buttons in admin

- "Save Draft" (keeps current status)
- "Set as CANDIDATE"
- "Publish as ARCHIVE" (hard-block if DoD A+B+C fails)
