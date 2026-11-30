type CoverSource = { id: number; cover_url: string | null };
type CoverWork = { cover_url: string | null; sources: CoverSource[] };

export function resolveCover(work: CoverWork): string | null {
  if (work.cover_url) return work.cover_url;
  const withCover = work.sources
    .filter((s) => s.cover_url)
    .sort((a, b) => a.id - b.id);
  return withCover.length > 0 ? withCover[0].cover_url : null;
}
