// Shared vocabulary
export type WorkForm = "short_story" | "poetry";
export type SourceType = "magazine" | "anthology" | "website" | "other";
export type LogStatus = "want_to_read" | "read";

// Generic named entity
export type NamedEntity = { id: number; name: string };

// Real entities
export type Author = { id: number; name: string; bio: string | null };
export type Language = { id: number; code: string; name: string };
export type Source = {
  id: number;
  name: string;
  source_type: SourceType;
  cover_url: string | null;
};

// Works: List shape and full shape

export type WorkListItem = {
  id: number;
  title: string;
  form: WorkForm;
  cover_url: string | null;
  authors: Author;
};

export type Work = WorkListItem & {
  synopsis: string | null;
  word_count: number | null;
  sources: Source[];
  genres: NamedEntity[];
  moods: (NamedEntity & { readers: number })[];
};

// Log: Summary and full

export type LogSummary = { id: number; status: LogStatus };

export type Log = LogSummary & {
  read_at: string | null;
  review: string | null;
  moods: NamedEntity[];
  languages: Language[];
};

// Detail-page (entity and works belonging to it)
export type AuthorWithWorks = Author & { works: WorkListItem[] };
export type SourceWithWorks = Source & { works: WorkListItem[] };

// Search or create
export type Selection = { id: number } | { newName: string } | null;
