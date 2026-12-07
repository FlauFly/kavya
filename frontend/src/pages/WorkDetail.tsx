import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router";
import { apiGet, apiPatch } from "../lib/api";
import type { Work } from "../types";
import { ShelfButton } from "../components/ShelfButton";
import { CoverImage } from "../components/CoverImage";
import { Loading } from "../components/Loading";
import { resolveCover } from "../lib/cover";
import styles from "./WorkDetail.module.css";
import { ImageUpload } from "../components/ImageUpload";

export function WorkDetail() {
  const { id } = useParams();
  const [work, setWork] = useState<Work | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [wordCount, setWordCount] = useState("");
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  function fetchWork() {
    if (!id) return;
    setLoading(true);
    apiGet<Work>(`/works/${id}`)
      .then((w) => {
        setWork(w);
        setTitle(w.title);
        setSynopsis(w.synopsis ?? "");
        setWordCount(w.word_count?.toString() ?? "");
        setCoverUrl(w.cover_url);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(fetchWork, [id]);

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setEditError(null);
    try {
      await apiPatch(`/works/${id}`, {
        title: title.trim(),
        synopsis: synopsis.trim() || null,
        word_count: wordCount === "" ? null : Number(wordCount),
        cover_url: coverUrl,
      });
    } catch (e) {
      setEditError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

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

      {editing ? (
        <form onSubmit={handleSave} className={styles.editForm}>
          <label className={styles.field}>
            Title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            Synopsis
            <textarea
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              rows={4}
              className={styles.textarea}
            />
          </label>
          <label className={styles.field}>
            Word count
            <input
              type="number"
              value={wordCount}
              onChange={(e) => setWordCount(e.target.value)}
              className={styles.input}
            />
          </label>
          <div className={styles.field}>
            Cover
            {coverUrl && <CoverImage src={coverUrl} title={title} size="sm" />}
            <ImageUpload onUploaded={(url) => setCoverUrl(url)} />
          </div>
          <div className={styles.actions}>
            <button
              type="submit"
              disabled={saving}
              className={styles.saveButton}
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={saving}
              className={styles.cancelButton}
            >
              Cancel
            </button>
          </div>
          {editError && <p className={styles.error}>{editError}</p>}
        </form>
      ) : (
        <div className={styles.detailHeader}>
          <div className={styles.coverWrap}>
            <CoverImage src={resolveCover(work)} title={work.title} size="lg" />
          </div>
          <h1 className={styles.title}>{work.title}</h1>
          <button
            type="button"
            className={styles.editButton}
            onClick={() => setEditing(true)}
          >
            Edit
          </button>
        </div>
      )}

      <p className={styles.meta}>
        by{" "}
        <Link to={`/authors/${work.authors.id}`}>
          <strong>{work.authors.name}</strong>
        </Link>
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
          {work.sources.map((s, i) => (
            <span key={s.id}>
              {i > 0 && ", "}
              <Link to={`/sources/${s.id}`}>{s.name}</Link>
            </span>
          ))}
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
