import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router";
import { apiGet } from "../lib/api";
import type { Work } from "../types";
import { ShelfButton } from "../components/ShelfButton";
import { CoverImage } from "../components/CoverImage";
import { Loading } from "../components/Loading";
import { resolveCover } from "../lib/cover";
import styles from "./WorkDetail.module.css";

export function WorkDetail() {
  const { id } = useParams();
  const [work, setWork] = useState<Work | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    apiGet<Work>(`/works/${id}`)
      .then(setWork)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  type LogRef = { id: number; status: "want_to_read" | "read" };
  const [log, setLog] = useState<LogRef | null>(null);

  const fetchLog = useCallback(() => {
    if (!id) return;
    apiGet<LogRef | null>(`/user-work-logs?work_id=${id}`)
      .then(setLog)
      .catch(() => setLog(null));
  }, [id]);

  useEffect(() => {
    fetchLog();
  }, [fetchLog]);

  if (loading) return <Loading message="Loading work..." />;
  if (error) return <p>Error: {error}</p>;
  if (!work) return <p>Work not found</p>;

  const themeClass = work.form === "poetry" ? "theme-poetry" : "theme-story";

  return (
    <div className={themeClass}>
      <Link to="/">← Back to works</Link>
      <div className={styles.detailHeader}>
        <div className={styles.coverWrap}>
          <CoverImage src={resolveCover(work)} title={work.title} size="lg" />
        </div>
        <h1 className={styles.title}>{work.title}</h1>
      </div>
      <p className={styles.meta}>
        by <strong className={styles.author}>{work.authors.name}</strong>
        {" · "}
        {work.form === "poetry" ? "Poetry" : "Short story"}
      </p>

      {work.synopsis && <p>{work.synopsis}</p>}

      {work.genres.length > 0 && (
        <p>
          <span className={styles.label}>Genres</span>:{" "}
          {work.genres.map((g) => g.name).join(", ")}
        </p>
      )}

      {work.sources.length > 0 && (
        <p>
          <span className={styles.label}>Published in</span>:{" "}
          {work.sources.map((s) => s.name).join(", ")}
        </p>
      )}

      {work.moods.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.label}>Moods</h3>
          <ul className={styles.moods}>
            {work.moods.map((m) => (
              <li key={m.id} className={styles.mood}>
                {m.name} ({m.readers} {m.readers === 1 ? "reader" : "readers"})
              </li>
            ))}
          </ul>
        </section>
      )}

      {work.word_count && (
        <p>
          <span className={styles.label}>Word count</span>: {work.word_count}
        </p>
      )}
      <div className={styles.section}>
        <ShelfButton workId={work.id} log={log} onChanged={fetchLog} />
      </div>
    </div>
  );
}
